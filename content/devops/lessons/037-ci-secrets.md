---
n: 37
slug: ci-secrets
title: "CI'dagi secret'lar va OIDC: bulutga kalitsiz kirish"
summary: "GitHub Actions secret'lari qayerda saqlanadi, runner'ga qanday yetib boradi va nega niqoblash (masking) kafolat emas. Fork PR'larda secret'lar yo'qligi, environment secret'lari va required reviewers. Uzoq muddatli bulut kalitlari o'rniga OIDC: job'ning JWT token'i, `sub` va `aud` claim'lari, bulutdagi trust policy, `permissions: id-token: write` va noto'g'ri yozilgan `sub` sharti xavfi. Ta'lim maqsadida script injection (`${{ }}` matnni skriptga almashtirishi) va pwn request mexanizmi ko'rsatiladi, himoya esa `env:` oraliq o'zgaruvchisi va eng kam huquq. Laboratoriyada niqoblash, fork xulqi, OIDC ruxsati va trust policy tekshiruvi."
duration: 60
sources:
  - id: gha-secrets
    note: "Secret'lar yaratish darajalari (repo, environment, organization), workflow'da ishlatish, `if:` ichida ishlatib bo'lmasligi, fork'dan ishga tushganda secret'lar berilmasligi"
  - id: gha-oidc
    note: "OIDC umumiy tuzilishi, token claim'lari, trust munosabati, qisqa muddatli token; `sub` formatlari va immutable subject (referens sahifa)"
  - id: gha-secure-use
    note: "Secret'lar bilan ishlash qoidalari, script injection himoyasi, `pull_request_target` va `workflow_run` xavfi, environment'da required reviewers"
quiz:
  - q: "Workflow'dagi qadam `env: DB_URL: ${{ secrets.DB_URL }}` bilan ishlaydi. Fork'dan kelgan PR'da bu qadam nega ko'pincha qulaydi?"
    options:
      - "Fork muallifi o'z repo'sida `DB_URL` secret nomini yoki qiymatini o'zgartirgan"
      - "Fork PR'ga secret berilmaydi: `DB_URL` bo'sh satr bo'lib qoladi va ulanish bo'lmaydi"
      - "Fork'dan ochilgan PR'lar workflow'ni umuman ishga tushira olmaydi, job boshlanmaydi"
      - "Secret'lar `push` event'iga bog'langan, `pull_request` da ular hech kimga berilmaydi"
    answer: 1
    explain: "Hujjatga ko'ra fork'dan trigger bo'lganda `GITHUB_TOKEN`dan tashqari secret'lar berilmaydi, sozlanmagan secret esa bo'sh satr beradi. Bu xavfsizlik chorasi: fork muallifi workflow kodini o'zgartirib secret'ni o'qiy olmasligi kerak. Workflow fork PR'da ishga tushadi, shuning uchun \"fork PR'lar workflow ishga tushira olmaydi\" degan fikr noto'g'ri; event turi (`push`) secret mavjudligini belgilamaydi."
  - q: "Jamoa AWS kalitini secret qilib saqlaydi va logda `***` ko'rib xotirjam. Ish jarayonida kimdir kalitni base64 qilib `echo` qildi. Logda nima ko'rinadi va nega?"
    options:
      - "`***`: runner secret'ning istalgan o'zgartirilgan shaklini ham o'zi taniy oladi"
      - "Bo'sh qator: secret `echo` argumentiga berilsa, runner butun qatorni o'chiradi"
      - "Kalit ochiq chiqmaydi: runner sizishni sezib, qadamni to'xtatadi va log'ni o'chiradi"
      - "Base64 satr niqoblanmay qolishi mumkin: o'zgartirilgan shakl redaksiyasi kafolatsiz"
    answer: 3
    explain: "Hujjatga ko'ra secret turli yo'llar bilan o'zgartirilishi mumkin, shuning uchun avtomatik redaksiya kafolat emas. Runner ayrim kodlangan shakllarni (jumladan base64) ham qidiradi, lekin kodlanayotgan matnga qator oxiri qo'shilsa ham (`echo` bilan `base64`ga uzatish) natija ro'yxatdagi satrga to'liq mos kelmay, ochiq chiqishi mumkin. Hosil qilingan qiymatni `::add-mask::` bilan ro'yxatdan o'tkazing."
  - q: "AWS rolining trust policy'sida faqat `aud` sharti bor, `sub` sharti yo'q. Nima xavf tug'diradi?"
    options:
      - "Xavf yo'q: token GitHub tomonidan imzolangan, AWS begona tokenni imzodan taniydi"
      - "Xavf arzimas: token qisqa muddatli bo'lgani uchun begona workflow ulgurmaydi"
      - "Istalgan tashkilotdagi istalgan repo'ning workflow'i ham shu rolni ola olishi mumkin"
      - "`sub` yo'q bo'lsa AWS faqat `main` branch tokenini qabul qilib, boshqasini rad etadi"
    answer: 2
    explain: "Token GitHub tomonidan imzolanadi va imzo to'g'ri bo'ladi, lekin uni kim olganini cheklaydigan shart `sub` (repo, branch yoki environment) va boshqa claim'larda. Hujjat ham kamida bitta shart belgilash kerakligini ta'kidlaydi. Qisqa muddat zararni cheklaydi, lekin ruxsat berilgan muddat ichida rol to'liq ishlaydi."
  - q: "Workflow `aws-actions/configure-aws-credentials` bilan `role-to-assume` beradi, lekin job `permissions: { contents: read }` bilan ishlaydi va qadam xato beradi. Nima yetishmaydi?"
    options:
      - "Repository secret `AWS_ACCESS_KEY_ID`"
      - "Job'da `id-token: write` ruxsati"
      - "Job'da `contents: write` ruxsati"
      - "OIDC ishlaydigan self-hosted runner"
    answer: 1
    explain: "OIDC token so'rash `id-token: write` ruxsatini talab qiladi (u faqat token olishga ruxsat beradi, boshqa resursga yozish huquqini bermaydi). `contents: read` token so'rashni qamrab olmaydi. Statik `AWS_ACCESS_KEY_ID` secret'i kerak emas, aynan shuni OIDC almashtiradi."
  - q: "Workflow'da `run: echo \"${{ github.event.pull_request.title }}\"` bor. Muallif PR sarlavhasiga qo'shtirnoq va `;` bilan boshqa buyruq yozdi. Nega bu ishlaydi va qanday tuzatiladi?"
    options:
      - "Ifoda shell ishga tushishidan oldin skriptga matn bo'lib qo'yiladi; `env:` orqali bering"
      - "Shell sarlavhani avtomatik ekranlaydi, qo'shimcha buyruq bajarilmaydi va tuzatish shart emas"
      - "Ifoda qo'shtirnoqsiz o'qiladi; `${{ toJSON(...) }}` bilan o'rash to'liq xavfsiz qiladi"
      - "Hosted runner ifodani kod deb bajaradi; self-hosted runner'ga o'tilsa muammo yo'qoladi"
    answer: 0
    explain: "`${{ }}` ifodasi runner skriptni yaratishdan oldin hisoblanadi va natija skript matniga to'g'ridan-to'g'ri qo'yiladi, shuning uchun qiymatdagi `\"; ...` shell sintaksisiga aylanadi. `env:` orqali berilsa qiymat xotirada o'zgaruvchi bo'lib turadi va skript matniga aralashmaydi. Runner turi bu mexanizmga ta'sir qilmaydi."
  - q: "Nega `pull_request_target` bilan PR'ning `head.sha` kodini checkout qilib, testlarni ishga tushirish xavfli?"
    options:
      - "Fork'dan olingan testlar kesh'siz sekin ishlab, repo'ning daqiqa limitini tugatadi"
      - "Bu trigger'da checkout `head.sha` ni ololmaydi va base branch kodi aldamchi yashil bo'ladi"
      - "Fork kodi base repo'ning secret'lari va yozish huquqi bor muhitda ishga tushib qoladi"
      - "GitHub bunday run'ni maintainer tasdiqlamaguncha ushlab, PR navbatini to'xtatib qo'yadi"
    answer: 2
    explain: "`pull_request_target` privileged kontekstda: base repo'ning secret'lari va yozish huquqi bor. Untrusted PR kodini shu kontekstda ishga tushirish fork muallifiga ularni beradi. Bu workflow sekinligi yoki checkout imkoniyati bilan bog'liq emas. Xavfsiz yo'l: `pull_request` (secret'siz) bilan sinash, privileged qismni alohida va untrusted kodni ishga tushirmaydigan qilish."
  - q: "Production deploy secret'larini himoyalashning qaysi usuli job faqat inson tasdig'idan keyin secret'ga kira olishini ta'minlaydi?"
    options:
      - "Secret'ni repository darajasida saqlab, `main` ga branch protection yoqish"
      - "Secret nomini tushunarsiz qilib, uni workflow'da boshqa `env` nomi bilan berish"
      - "Organization secret'i qilib, unga barcha repository'larga ruxsat berish"
      - "Secret'ni required reviewers belgilangan environment ichiga joylashtirish"
    answer: 3
    explain: "Environment secret'larini job faqat reviewer tasdiqlagandan keyin oladi (secure-use bo'limi). Repository secret'iga write huquqi bor har kim workflow orqali kira oladi, branch protection bunga to'siq emas. Nomni yashirish himoya emas, organization miqyosida ruxsat berish esa doirani kengaytiradi."
task:
  title: "Trust policy tekshiruvi: sub naqshi va aud"
  prompt: |
    Bulut tomonida OIDC trust policy qanday tekshirishini yozing.

    - `subMatches(pattern, sub)` - `StringLike` kabi: `*` istalgan belgilar ketma-ketligi (bo'sh ham), `?` bitta belgi, boshqa hamma belgi (shu jumladan `.`) aynan o'zi. Naqsh **butun** satrga mos kelishi kerak, prefiks mos kelishi yetmaydi.
    - `trustAllows(trust, claims)` - `claims.aud` aynan `trust.aud`ga teng va `claims.sub` `trust.sub` ro'yxatidagi kamida bitta naqshga mos kelsa `true`.

    Starter naqshning birinchi `*`ini o'chirib, satr boshini tekshiradi va `aud`ni e'tiborsiz qoldiradi. Testlar prefiks hujumi (`...main-evil`), o'rtadagi `*`, `.` ning literal ekanligi, `?` va noto'g'ri `aud` holatlarini tekshiradi.
  lang: ts
  starter: |
    type Trust = { aud: string; sub: string[] };
    type Claims = { aud: string; sub: string };

    // StringLike naqshi: `*` istalgan belgilar ketma-ketligi, `?` bitta belgi, qolganlari aynan o'zi.
    function subMatches(pattern: string, sub: string): boolean {
      // TODO: naqsh butun satrga mos kelsin va maxsus belgilar (masalan `.`) literal bo'lsin
      return sub.startsWith(pattern.replace("*", ""));
    }

    // Bulut tomonidagi trust policy: aud aynan teng, sub kamida bitta naqshga mos.
    function trustAllows(trust: Trust, claims: Claims): boolean {
      // TODO: aud ham tekshirilsin
      return trust.sub.some((p) => subMatches(p, claims.sub));
    }

    const trust: Trust = { aud: "sts.amazonaws.com", sub: ["repo:acme/ingest-api:environment:production"] };
    console.log(trustAllows(trust, { aud: "sts.amazonaws.com", sub: "repo:acme/ingest-api:environment:production" }));
    console.log(trustAllows(trust, { aud: "sts.amazonaws.com", sub: "repo:acme/ingest-api:environment:production-evil" }));
  solution: |
    type Trust = { aud: string; sub: string[] };
    type Claims = { aud: string; sub: string };

    // StringLike naqshi: `*` istalgan belgilar ketma-ketligi, `?` bitta belgi, qolganlari aynan o'zi.
    function subMatches(pattern: string, sub: string): boolean {
      const re = pattern
        .split("")
        .map((ch) => (ch === "*" ? ".*" : ch === "?" ? "." : ch.replace(/[.+^${}()|[\]\\]/g, "\\$&")))
        .join("");
      return new RegExp(`^${re}$`).test(sub);
    }

    // Bulut tomonidagi trust policy: aud aynan teng, sub kamida bitta naqshga mos.
    function trustAllows(trust: Trust, claims: Claims): boolean {
      return claims.aud === trust.aud && trust.sub.some((p) => subMatches(p, claims.sub));
    }

    const trust: Trust = { aud: "sts.amazonaws.com", sub: ["repo:acme/ingest-api:environment:production"] };
    console.log(trustAllows(trust, { aud: "sts.amazonaws.com", sub: "repo:acme/ingest-api:environment:production" }));
    console.log(trustAllows(trust, { aud: "sts.amazonaws.com", sub: "repo:acme/ingest-api:environment:production-evil" }));
  solutionNotes: |
    - `StringLike` butun satrni solishtiradi: regex'ni `^...$` bilan o'rang. Aks holda `repo:acme/ingest-api:ref:refs/heads/main` naqshi `...main-evil` satrini ham o'tkazadi.
    - Naqshdagi `.`, `+`, `(`, `$` kabi belgilar regex'da maxsus: ularni ekranlang (`\\$&`), faqat `*` va `?` ni `.*` va `.` ga almashtiring. Aks holda `a.b` naqshi `aXb`ga ham mos keladi.
    - Satrni belgi-belgi qayta ishlash ekranlashni ketma-ketlikdan mustaqil qiladi (ekranlangan `*` ni qayta almashtirib yuborish xavfi yo'q).
    - `aud` alohida va aynan teng tekshiriladi: `sub` mos bo'lsa ham, boshqa auditoriya uchun chiqarilgan token qabul qilinmaydi.
  checklist:
    - "Naqsh `^...$` bilan butun satrga mos keladi"
    - "`*` va `?` dan boshqa belgilar literal (nuqta ham)"
    - "`*` satrning o'rtasida ham ishlaydi"
    - "`aud` aynan solishtiriladi"
---

## Muammo

`ingest-api` deploy workflow'i AWS'ga image yuklaydi va servisni yangilaydi. Buning uchun repository secret'larida `AWS_ACCESS_KEY_ID` va `AWS_SECRET_ACCESS_KEY` turibdi: ikki yil oldin IAM foydalanuvchisi uchun yaratilgan, hech qachon almashtirilmagan. Kalit qo'shilgan paytdagi dasturchi kompaniyadan ketgan, lekin kalit hali ishlaydi. Repository'ga write huquqi bor har kim workflow faylini o'zgartirib, kalitni boshqa serverga yuborishi mumkin. Keyingi kuni kimdir debug uchun `set -x` qo'shadi, log'da `***` o'rniga kalit boshqa shaklda chiqadi. Kalitni almashtirish kerak bo'lsa, uni 12 ta repository'da, har birida qo'lda yangilash kerak.

Yana ikkita belgi. Birinchisi: tashqi hissador fork'dan PR ochadi, integration test `DB_URL` secret'i bo'sh bo'lgani uchun qulaydi, jamoa esa "secret'ni fork'larga ham berish kerakmi" deb savol beradi. Ikkinchisi: PR sarlavhasini tekshiradigan kichik workflow bir kuni kutilmagan buyruq bajaradi. Uchalasi ham bitta savolga tayanadi: CI job'i bulutga yoki boshqa tizimga kirish huquqini qanday oladi va bu huquq kimga, qancha vaqtga berilgan?

Bu darsda GitHub Actions misolida ikki yechim ko'riladi. Secret'lar: nima uchun ular tanlangan odamlar uchungina xavfsiz va qayerda sinadi. OIDC: statik kalitning o'zini yo'q qilish. Platforma boshqa bo'lsa ham (GitLab CI, boshqa bulut), g'oya bir xil.

## Asosiy g'oya

### Secret nima va qayerda saqlanadi

Actions secret'i nomlangan shifrlangan qiymat. Uni uch darajada yaratish mumkin: repository, environment va organization (organization secret'ida qaysi repository'lar ko'rishi ko'rsatiladi). Workflow'da `${{ secrets.NOM }}` bilan o'qiladi va qadamga `env:` yoki `with:` orqali beriladi. Hujjatdagi muhim qoidalar:

- Sozlanmagan secret xato bermaydi, `${{ secrets.NOM }}` bo'sh satr qaytaradi. Shuning uchun "secret yo'q" holati ko'pincha keyingi qadamda g'alati xato bilan chiqadi.
- Secret'ni `if:` ichida to'g'ridan-to'g'ri ishlatib bo'lmaydi. Uni job darajasidagi `env:` ga qo'yib, `if: env.NOM != ''` bilan tekshiriladi.
- Fork'dan ishga tushgan workflow'ga `GITHUB_TOKEN`dan boshqa secret'lar berilmaydi. Dependabot eventlari tomonidan ishga tushgan workflow'larga ham oddiy Actions secret'lari berilmaydi (ular uchun alohida Dependabot secret'lari bor).
- Reusable workflow'ga secret'lar avtomatik o'tmaydi: chaqiruvchi ularni aniq uzatishi kerak.
- Repository'ga write huquqi bor har kim barcha repository secret'larini workflow orqali o'qiy oladi. Shuning uchun secret'ga bog'langan credential eng kam huquqli bo'lishi kerak.

`GITHUB_TOKEN` har job uchun avtomatik yaratiladigan qisqa muddatli token. Uning huquqlari `permissions:` bilan cheklanadi. Hujjat tavsiyasi: repository default'ini faqat o'qishga qo'yish va kerakli job'ga huquqni alohida ko'tarish.

### Niqoblash (masking) kafolat emas

Runner log'ga chiqayotgan qatorlarni secret qiymatlari ro'yxati bilan solishtiradi va mos kelganini `***` ga almashtiradi. Hujjat ochiq aytadi: secret turli yo'llar bilan o'zgartirilishi mumkin, shuning uchun avtomatik redaksiya kafolat emas. Amaliy oqibatlar:

- O'zgartirilgan shaklning (base64, URL-encoding, JWT ichiga o'ralgan qiymat) niqoblanishiga ishonmang: runner ba'zi oddiy kodlashlarni taniydi, lekin hammasini emas. Hosil qilingan qiymatni `::add-mask::QIYMAT` bilan ro'yxatdan o'tkazing.
- JSON, XML yoki YAML blobini bitta secret qilmang: ichidagi qiymat to'liq moslikka tushmay qolishi mumkin. Har sirni alohida secret qiling.
- Redaksiya runner'da bajariladi, shuning uchun u faqat job ichida ishlatilgan secret'larni biladi. Agar secret log'ga niqobsiz chiqib ketsa, log'ni o'chirish va secret'ni almashtirish kerak.
- Buyruq qatori argumenti sifatida berilgan secret boshqa jarayonlarga `ps` orqali ko'rinadi. Muhit o'zgaruvchisi yoki stdin afzal.

### Environment va tasdiqlash

Environment (masalan `production`) o'z secret'lari, himoya qoidalari va ruxsat etilgan branch'lar ro'yxatiga ega. Required reviewers belgilansa, job environment'ga murojaat qilganda to'xtaydi va tasdiqlangunga qadar secret'larga kira olmaydi. Production kaliti shu yerda turishi kerak, repository darajasida emas.

### Statik kalit o'rniga OIDC

Statik kalit bilan muammo uning umri: u yaratilgan kundan o'chirilgan kungacha o'g'irlash mumkin. OpenID Connect (OIDC) yondashuvida GitHub bulut oldida workflow'ning "pasporti"ni bergan tomon bo'ladi. Uzoq muddatli kalit saqlanmaydi, har job uchun alohida qisqa muddatli token olinadi. Hujjatdagi ketma-ketlik:

1. Bulutda trust o'rnatiladi: qaysi workflow'lar qaysi rolni olishi mumkin.
2. Job ishga tushganda GitHub OIDC provayderi JWT (JSON Web Token) yaratadi. Unda workflow haqida da'volar (claim'lar) bor.
3. Qadam token'ni so'raydi (bunga `id-token: write` ruxsati kerak) va bulutga taqdim etadi.
4. Bulut imzoni va claim'larni trust shartlari bilan solishtiradi va faqat shu job davomida amal qiladigan qisqa muddatli kirish token'ini beradi.

```mermaid
sequenceDiagram
  participant J as Job (runner)
  participant G as GitHub OIDC provayder
  participant C as Bulut (STS)
  J->>G: token so'rovi (audience)
  G-->>J: JWT: iss, aud, sub, ref, repository ...
  J->>C: AssumeRoleWithWebIdentity (JWT)
  C->>C: imzo (JWKS) va trust shartlari: aud, sub
  C-->>J: qisqa muddatli credential
  J->>C: deploy buyruqlari
```

`ACTIONS_ID_TOKEN_REQUEST_URL` va `ACTIONS_ID_TOKEN_REQUEST_TOKEN` muhit o'zgaruvchilari orqali token so'raladi, lekin amalda buni `aws-actions/configure-aws-credentials` kabi rasmiy login action'lar bajaradi.

## Chuqurroq: claim'lar va trust policy

JWT'dagi asosiy claim'lar: `iss` (issuer, GitHub uchun `https://token.actions.githubusercontent.com`), `aud` (auditoriya: default'da repository egasining URL'i, bulutlar odatda o'zining qiymatini kutadi, masalan AWS uchun `sts.amazonaws.com`), `sub` (subject claim, workflow identifikatori) va qo'shimcha claim'lar: `repository`, `ref`, `environment`, `event_name`, `job_workflow_ref`, `runner_environment` va boshqalar.

`sub` formati job qaysi kontekstda ishlaganiga bog'liq (hujjat bo'yicha):

| Kontekst | `sub` |
|---|---|
| Job'da `environment` bor | `repo:ORG/REPO:environment:NOM` |
| `pull_request` eventi, environment yo'q | `repo:ORG/REPO:pull_request` |
| Branch'dagi push | `repo:ORG/REPO:ref:refs/heads/BRANCH` |
| Tag | `repo:ORG/REPO:ref:refs/tags/TAG` |

Hujjatdagi yana bir yangilik: 2026-yil 15-iyuldan keyin yaratilgan repository'lar default'da o'zgarmas (immutable) subject formatini oladi, unda owner va repository ID raqamlari bor (`repo:acme@123456/ingest-api@456789:ref:refs/heads/main`). Sabab: nomlar qayta ishlatilishi mumkin va yangi egasi eski `sub`ni takrorlashi mumkin. Trust policy repository ishlatadigan formatga mos bo'lishi kerak.

AWS'dagi trust policy shunga o'xshash ko'rinadi (konfiguratsiya namunasi, bu yerda ishga tushmaydi):

```json
{
  "Effect": "Allow",
  "Principal": { "Federated": "arn:aws:iam::123456789012:oidc-provider/token.actions.githubusercontent.com" },
  "Action": "sts:AssumeRoleWithWebIdentity",
  "Condition": {
    "StringEquals": { "token.actions.githubusercontent.com:aud": "sts.amazonaws.com" },
    "StringLike":   { "token.actions.githubusercontent.com:sub": "repo:acme/ingest-api:environment:production" }
  }
}
```

Eng ko'p uchraydigan xato: `sub` sharti yo'q yoki juda keng (`repo:acme/*`). Hujjat ham kamida bitta shart bo'lishini talab qiladi: token imzosi to'g'ri bo'lishi yetarli emas, chunki GitHub'dagi har repository'ning token'i bir xil kalit bilan imzolanadi. Faqat `aud` bo'lsa, istalgan tashkilotning istalgan workflow'i rolni olishi mumkin. `repo:acme/*` esa tashkilotdagi har repository, har branch va har PR'ni (shu repo'dan ochilgan) ichiga oladi. Eng toraytirilgan variant: production uchun environment, uni esa required reviewers himoya qiladi. Shunda tasdiqsiz job'ga `sub` da `environment:production` chiqmaydi.

Boshqa claim'lar qo'shimcha shart bo'la oladi: `job_workflow_ref` (reusable workflow'ni qat'iy belgilash), `event_name` (masalan faqat `push`), `repository_owner_id`.

## Ta'lim maqsadida: script injection va pwn request

> **Ta'lim maqsadida.** Bu bo'limdagi usullar faqat shu darsning o'quv modelida ko'rsatiladi; ularni faqat o'z repository'ngizda yoki yozma ruxsat va kelishilgan doirada sinang. Ruxsatsiz qo'llash Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) va 278-4-moddasi (Kompyuter axborotini modifikatsiyalashtirish) doirasiga tushishi mumkin (kurs talqini). Batafsil: AppSec kursining 9-darsi.

**Script injection.** `${{ ... }}` ifodasi runner skriptni shell'ga bermasdan oldin hisoblanadi va natija skript matniga qo'yiladi. Agar ifoda PR sarlavhasi, branch nomi yoki issue matni kabi tashqaridan boshqariladigan qiymatni o'qisa, o'sha qiymat skript kodining bir qismi bo'lib qoladi. Hujjatdagi himoya: qiymatni `env:` orqali oraliq o'zgaruvchiga berish (u xotirada o'zgaruvchi bo'lib turadi va skript matniga aralashmaydi) yoki uni action'ga argument qilib berish.

**Pwn request.** `pull_request_target` va `workflow_run` triggerlari privileged: ular asosiy branch'ning kontekstida, secret'lar va yozish huquqi bilan ishlaydi. Agar shunday workflow fork PR'ning kodini checkout qilib ishga tushirsa, fork muallifining kodi ana shu huquqlar bilan bajariladi. Hujjat tavsiyasi: bu triggerlardan keraksiz joyda foydalanmang va ularda ishonchsiz kodni checkout qilmang; kodni sinash uchun secret'siz `pull_request` ishlating.

## Misol: laboratoriya

Birinchi blok secret'ning ikki yuzini ko'rsatadi: o'z PR'ida qiymat niqoblanadi, fork'dan kelganda esa umuman berilmaydi. Keyin niqoblash faqat aynan mos qiymatni topishini tekshiradi: parol o'girilgan shaklda yozilganda `***` bo'lmaydi. Natija modelniki: model hujjatdagi qoidalarni takrorlaydi, real runner'ning xulqi bundan murakkabroq bo'lishi mumkin.

```ops run
const wf = ops.ci.load(`
on:
  pull_request: { branches: [main] }
permissions: { contents: read }
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
      - run: npm test
        env:
          DB_URL: \${{ secrets.DB_URL }}
`);
const secrets = { DB_URL: "postgres://app:S3cr3tPw@db.internal:5432/telemetry" };
const steps = { "npm test": { duration: 12 } };
for (const [nom, fork] of [["shu repo'dan PR", false], ["fork'dan PR", true]] as const) {
  const r = ops.ci.run(wf, { secrets, steps, event: { name: "pull_request", base: "main", head: "feat/x", fork } });
  const line = r.job("test").steps.flatMap((s) => s.log).find((l) => l.includes("DB_URL"));
  console.log(nom.padEnd(16), r.conclusion, "|", line.trim());
}

// Niqoblash aynan moslikka tayanadi: o'zgartirilgan qiymat niqoblanmaydi
const wf2 = ops.ci.load("on: push\npermissions: { contents: read }\njobs: { t: { runs-on: ubuntu-latest, steps: [{ run: print-plain }, { run: print-reversed }] } }");
const pw = "S3cr3tPw", rev = [...pw].reverse().join("");
const r2 = ops.ci.run(wf2, { secrets: { DB_PASSWORD: pw }, steps: {
  "print-plain": { duration: 1, log: ["connect password=" + pw] },
  "print-reversed": { duration: 1, log: ["connect password=" + rev] } } });
r2.job("t").steps.flatMap((s) => s.log).filter((l) => l.startsWith("connect")).forEach((l) => console.log(l));
```

```text
shu repo'dan PR  success | DB_URL: ***
fork'dan PR      success | DB_URL:
connect password=***
connect password=wPt3rc3S
```

O'z PR'ida `DB_URL` `***` bo'ldi, fork'da esa bo'sh qoldi: `DB_URL:` dan keyin hech narsa yo'q. Shu sababli test fork PR'da qulaydi va jamoaga to'g'ri yechim "secret'ni fork'ga ham berish" emas, fork uchun secret talab qilmaydigan test (masalan service container bilan, 35-darsda) va maintainer tasdig'idan keyin ishga tushadigan alohida tekshiruv. Pastdagi ikki satr niqoblash chegarasini ko'rsatadi: oddiy qiymat `***`, o'girilgan qiymat esa log'da ochiq turibdi.

Ikkinchi blok OIDC'ni ko'rsatadi: `id-token: write` bo'lmasa model action'i xato beradi (xabar `configure-aws-credentials` action'ining xabariga o'xshatilgan), bo'lsa muvaffaqiyatli; so'ng `ci.lint` ruxsat yetishmovchiligini va pin qilinmagan action'larni (38-darsda) topadi.

```ops run
const mk = (perm: string) => ops.ci.load(`
on: push
permissions: ${perm}
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: aws-actions/configure-aws-credentials@v4
        with:
          role-to-assume: arn:aws:iam::123456789012:role/ingest-deploy
          aws-region: eu-central-1
      - run: ./deploy.sh
`);
for (const p of ["{ contents: read }", "{ contents: read, id-token: write }"]) {
  const r = ops.ci.run(mk(p), { steps: { "./deploy.sh": { duration: 5 } } });
  const s = r.job("deploy").steps.find((x) => x.name.includes("aws-actions"));
  console.log(p, "->", r.conclusion, "|", s.log.filter((l) => /error|Assuming/.test(l)).join(" ").trim());
}
ops.ci.lint(mk("{ contents: read }")).print();
```

```text
{ contents: read } -> failure | ##[error]It looks like you might be trying to authenticate with OIDC. Did you mean to set the `id-token` permission? ##[error]Process completed with exit code 1.
{ contents: read, id-token: write } -> success | Assuming role with OIDC (qisqa muddatli token, uzoq muddatli kalit yo'q)
warning jobs.deploy.steps[0].uses: 'aws-actions/configure-aws-credentials@v4' to'liq 40 belgili commit SHA'ga pin qilinmagan (teg ko'chirilishi mumkin - supply chain hujumi, masalan 2025 tj-actions/changed-files)
warning jobs.deploy.steps[0]: OIDC uchun `permissions: id-token: write` kerak
```

Birinchi holatda `id-token` ruxsati yo'q: job token so'ray olmadi. Ikkinchida model "Assuming role with OIDC" deb yozdi. Lint ruxsat yetishmovchiligini workflow ishga tushmasdan ko'rsatdi. Real runner'da bu xato logi action versiyasiga qarab o'zgaradi, lekin sabab bir xil.

Uchinchi blok trust policy qarorini ko'rsatadi. `sub` shartini juda keng yozish nimani ochib yuborishini beshta token bilan solishtiramiz (claim'lar hujjatdagi formatda, GitHub'dan olingan real token emas). Pastda ikkinchi qism script injection mexanizmini: model `${{ }}` ni skript matniga qanday almashtirishini ko'rsatadi. Qiymat zararsiz (`echo INJECTED`) tanlangan.

```ops run
const claims = { aud: "sts.amazonaws.com" };
const like = (p: string, s: string) => new RegExp("^" + p.split("*").map((x) => x.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join(".*") + "$").test(s);
const allows = (t: { aud: string; sub: string[] }, c: { aud: string; sub: string }) => c.aud === t.aud && t.sub.some((p) => like(p, c.sub));
const strict = { aud: "sts.amazonaws.com", sub: ["repo:acme/ingest-api:environment:production"] };
const loose = { aud: "sts.amazonaws.com", sub: ["repo:acme/*"] };
const cases = [
  ["production environment", "repo:acme/ingest-api:environment:production"],
  ["main branch (environment'siz)", "repo:acme/ingest-api:ref:refs/heads/main"],
  ["PR (shu repo)", "repo:acme/ingest-api:pull_request"],
  ["boshqa repo", "repo:acme/dashboard:environment:production"],
  ["boshqa tashkilot", "repo:evil/ingest-api:environment:production"],
];
ops.table(cases.map(([nom, sub]) => ({ holat: nom, "qat'iy": allows(strict, { ...claims, sub }), "repo:acme/*": allows(loose, { ...claims, sub }) })));

const attackTitle = 'x"; echo INJECTED; echo "';
const ctx = { github: { event: { pull_request: { title: attackTitle } } }, env: { TITLE: attackTitle } };
console.log("1) inline :", ops.ci.interpolate('echo "PR: ${{ github.event.pull_request.title }}"', ctx));
console.log("2) env    :", ops.ci.interpolate('echo "PR: $TITLE"', ctx));
```

```text
 holat                         | qat'iy | repo:acme/*
-------------------------------+--------+-------------
 production environment        | true   | true
 main branch (environment'siz) | false  | true
 PR (shu repo)                 | false  | true
 boshqa repo                   | false  | true
 boshqa tashkilot              | false  | false
1) inline : echo "PR: x"; echo INJECTED; echo ""
2) env    : echo "PR: $TITLE"
```

Qat'iy policy faqat tasdiqlangan `production` environment'iga mos keldi. `repo:acme/*` esa tashkilotdagi har repository'ning har job'iga rolni berdi, jumladan PR kontekstiga. Faqat boshqa tashkilot rad etildi. Script injection qismida birinchi qator skript matniga aylangan: `echo "PR: x"; echo INJECTED; echo ""`, ya'ni bitta `echo` o'rniga uchta buyruq. Ikkinchi qatorda skript matni o'zgarmadi, sarlavha `$TITLE` o'zgaruvchisining qiymati bo'lib qoladi va shell uni ma'lumot sifatida o'qiydi.

### Mashq: trust policy tekshiruvi

Bulut tomonidagi tekshiruvni o'zingiz yozing. Starter naqshning `*` belgisini o'chirib, satr boshini tekshiradi va `aud`ni hisobga olmaydi. Natijada ro'yxatdagi naqsh bilan boshlanadigan har qanday `sub` o'tadi.

```ops run
type Trust = { aud: string; sub: string[] };
type Claims = { aud: string; sub: string };

// StringLike naqshi: `*` istalgan belgilar ketma-ketligi, `?` bitta belgi, qolganlari aynan o'zi.
function subMatches(pattern: string, sub: string): boolean {
  // TODO: naqsh butun satrga mos kelsin va maxsus belgilar (masalan `.`) literal bo'lsin
  return sub.startsWith(pattern.replace("*", ""));
}

// Bulut tomonidagi trust policy: aud aynan teng, sub kamida bitta naqshga mos.
function trustAllows(trust: Trust, claims: Claims): boolean {
  // TODO: aud ham tekshirilsin
  return trust.sub.some((p) => subMatches(p, claims.sub));
}

const trust: Trust = { aud: "sts.amazonaws.com", sub: ["repo:acme/ingest-api:environment:production"] };
console.log(trustAllows(trust, { aud: "sts.amazonaws.com", sub: "repo:acme/ingest-api:environment:production" }));
console.log(trustAllows(trust, { aud: "sts.amazonaws.com", sub: "repo:acme/ingest-api:environment:production-evil" }));
```

```ops test
check("aniq naqsh aniq sub'ga mos", () =>
  trustAllows({ aud: "a", sub: ["repo:acme/ingest-api:ref:refs/heads/main"] }, { aud: "a", sub: "repo:acme/ingest-api:ref:refs/heads/main" }));
check("prefiks hujumi: ...main-evil rad etiladi", () =>
  !trustAllows({ aud: "a", sub: ["repo:acme/ingest-api:ref:refs/heads/main"] }, { aud: "a", sub: "repo:acme/ingest-api:ref:refs/heads/main-evil" }));
check("oxirgi * butun environment nomini qamrab oladi", () =>
  trustAllows({ aud: "a", sub: ["repo:acme/ingest-api:environment:*"] }, { aud: "a", sub: "repo:acme/ingest-api:environment:staging" }));
check("o'rtadagi *: repo nomi o'rnida", () =>
  trustAllows({ aud: "a", sub: ["repo:acme/*:ref:refs/heads/main"] }, { aud: "a", sub: "repo:acme/worker:ref:refs/heads/main" }) &&
  !trustAllows({ aud: "a", sub: ["repo:acme/*:ref:refs/heads/main"] }, { aud: "a", sub: "repo:acme/worker:ref:refs/heads/dev" }));
check("nuqta literal: a.b naqshi aXb ga mos emas", () =>
  trustAllows({ aud: "a", sub: ["repo:acme/a.b:*"] }, { aud: "a", sub: "repo:acme/a.b:ref:x" }) &&
  !trustAllows({ aud: "a", sub: ["repo:acme/a.b:*"] }, { aud: "a", sub: "repo:acme/aXb:ref:x" }));
check("? aynan bitta belgi", () =>
  trustAllows({ aud: "a", sub: ["repo:acme/app-?:*"] }, { aud: "a", sub: "repo:acme/app-1:ref:x" }) &&
  !trustAllows({ aud: "a", sub: ["repo:acme/app-?:*"] }, { aud: "a", sub: "repo:acme/app-12:ref:x" }));
check("noto'g'ri aud rad etiladi", () =>
  !trustAllows({ aud: "sts.amazonaws.com", sub: ["repo:acme/*"] }, { aud: "https://github.com/acme", sub: "repo:acme/x:ref:y" }));
```

## Qachon qo'llamaslik kerak

- **Hamma narsa uchun OIDC emas.** Uchinchi tomon servislarning ko'pi OIDC'ni qabul qilmaydi (eski SaaS API'lari, ba'zi registry'lar). U yerda secret qoladi: eng kam huquqli, environment'ga bog'langan, aylantiriladigan (rotation) secret.
- **Repo-darajali secret'ga production kaliti qo'yilmaydi.** Environment va required reviewers bor ekan, ular ishlatilsin. Tasdiqsiz secret ko'rinadigan har job kichik zaif nuqta.
- **Niqoblashga tayanib secret'ni log'ga yaqinlashtirmang.** `set -x`, `env | sort`, `printenv` va debug rejimlari secret'ni o'zgartirilgan yoki bo'lingan holda chiqarishi mumkin.
- **OIDC xavfsizlikni o'zi kafolatlamaydi.** Keng `sub` sharti statik kalitdan ham yomon bo'lishi mumkin: kalit hech bo'lmaganda bitta joyda turadi, keng trust esa hamma uchun ochiq. Trust'ni toraytiring va rolga eng kam huquq bering.
- **`pull_request_target` ishlatmang** (aniq kerak bo'lmasa). Fork PR'ga izoh yozish yoki label qo'yish kabi ishlarni privileged workflow'da kodni checkout qilmasdan bajaring.
- **Self-hosted runner va OIDC.** Self-hosted runner'ni noto'g'ri sozlash secret'larni boshqa job'larga ko'rinadigan qiladi (42-darsda). OIDC trust'da `runner_environment` claim'i orqali runner turini ham cheklash mumkin.

## Production'da

- Repository'ning `permissions` default'ini `contents: read` ga tushiring va yozish huquqini job darajasida bering. Lint (`ops.ci.lint`, actionlint) ruxsatsiz OIDC va ifodadagi untrusted kiritmalarni topadi.
- Statik bulut kalitlarini ro'yxatga oling (`gh secret list`, organization darajasida ham) va ularni OIDC'ga o'tkazing. O'tgach, IAM foydalanuvchisi kalitlarini o'chiring.
- Trust policy'ga `aud` va `sub` shartini yozing; production uchun environment `sub`ini ishlating va uni required reviewers bilan himoyalang. Repository ishlatadigan `sub` formatini (an'anaviy yoki immutable) tekshiring.
- Workflow fayllari (`.github/workflows`) uchun `CODEOWNERS` belgilang: secret'larga kirishni o'zgartiradigan o'zgarish review'siz kirmasin.
- `run:` ichida `github.event.*.title`, `body`, `head_ref`, `head_commit.message` kabi qiymatlarni to'g'ridan-to'g'ri ishlatmang, ular `env:` orqali beriladi.
- Secret chiqib ketgan bo'lsa: avval qiymatni bekor qiling yoki aylantiring, so'ng log'ni o'chiring. Teskari tartib xavfli.
- Secret'larni aylantirishni jadvalga qo'ying. Bulutdagi audit log'ida `AssumeRoleWithWebIdentity` chaqiruvlarining `sub` qiymatlarini ko'rib turing.
- Kubernetes ichidagi secret'lar va ularni boshqarish: 61 va 115-darslarda.

## Xulosa

- CI secret'i repository'ga write huquqi borlarga ochiq, fork'dan ishga tushganda berilmaydi va niqoblash faqat aynan mos qiymatni topadi, o'zgartirilgan shaklni emas.
- Production secret'larini environment'ga qo'ying va required reviewers bilan himoyalang; `GITHUB_TOKEN` huquqlarini `permissions` bilan toraytiring.
- OIDC statik bulut kalitini yo'qotadi: job qisqa muddatli JWT oladi, bulut `aud` va `sub` claim'larini trust policy bilan solishtirib qisqa muddatli credential beradi. Buning uchun `id-token: write` kerak.
- Trust policy'ning xavfsizligi `sub` shartining aniqligida: faqat `aud` yoki `repo:acme/*` juda keng, environment `sub`i eng tor va tasdiq bilan himoyalangan.
- `${{ }}` ifodasi skript matniga almashtiriladi (script injection): ishonchsiz qiymatni `env:` orqali bering. `pull_request_target`da fork kodini ishga tushirmang (pwn request).
