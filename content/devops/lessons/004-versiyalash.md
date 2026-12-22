---
n: 4
slug: versiyalash
title: "Versiyalash va release: SemVer, Conventional Commits va changelog"
summary: "Versiya raqami va'da: mijoz kod yangilanganda nima buzilishini bilishi kerak. Semantic Versioning 2.0.0 qoidalari (MAJOR.MINOR.PATCH, 0.y.z, pre-release va build metadata, precedence), npm range'lari (`^`, `~`, 0.x tuzog'i) va ularning haqiqiy chegaralari, lockfile bilan farqi. Conventional Commits formati (`feat`, `fix`, `!`, `BREAKING CHANGE`) va undan keyingi versiyani avtomatik hisoblash, Keep a Changelog bo'yicha changelog. Real git tag'lar, `git describe`, `npm version` va npm `semver` paketi bilan, laboratoriyada ops.semver bilan solishtiriladi."
duration: 55
sources:
  - id: semver
    note: "Semantic Versioning 2.0.0: 1-11 bandlar (public API, 0.y.z, patch/minor/major qoidalari, pre-release, build metadata, precedence)"
  - id: node-semver
    note: "npm semver paketi: range grammatikasi (caret, tilde, x-range, hyphen), prerelease va `includePrerelease`, `inc`"
  - id: conventional-commits
    note: "Commit xabari strukturasi, `feat` va `fix`, `!` va BREAKING CHANGE, SemVer bilan bog'liqligi"
  - id: keep-a-changelog
    note: "Changelog tamoyillari: odamlar uchun, versiya bo'yicha, o'zgarish turlari, Unreleased bo'limi"
quiz:
  - q: "`worker` kutubxonasi 0.2.9 va 0.3.0 versiyalarida mavjud. `package.json`da `\"queue-client\": \"^0.2.3\"` yozilgan. `npm install` qaysi versiyani oladi?"
    options:
      - "0.3.0, chunki `^` belgisi minor va patch yangilanishlariga ruxsat beradi"
      - "0.2.3 aynan, chunki 0.x versiyalarda `^` belgisi aniq versiyani qotiradi"
      - "0.2.9, chunki 0.x da caret chegarasi minor raqamdan yuqoriga o'tmaydi"
      - "Registry'dagi eng so'nggi versiya, chunki 0.x da `^` chegarasi qo'llanmaydi"
    answer: 2
    explain: "SemVer 0.y.z ni boshlang'ich rivojlanish deb ataydi (har narsa o'zgarishi mumkin), shuning uchun npm 0.x da minor raqamni major o'rnida ko'radi: `^0.2.3` = `>=0.2.3 <0.3.0`, `^0.0.3` esa faqat 0.0.3. Real `semver` paketi va laboratoriya bir xil chegarani berdi."
  - q: "Quyidagilardan qaysi birida SemVer precedence to'g'ri tartiblangan (kichigidan kattasiga)?"
    options:
      - "`1.0.0-alpha < 1.0.0-alpha.1 < 1.0.0-beta.2 < 1.0.0-beta.11 < 1.0.0-rc.1 < 1.0.0`"
      - "`1.0.0-alpha < 1.0.0-alpha.1 < 1.0.0-beta.11 < 1.0.0-beta.2 < 1.0.0-rc.1 < 1.0.0`"
      - "`1.0.0 < 1.0.0-alpha < 1.0.0-alpha.1 < 1.0.0-beta.2 < 1.0.0-beta.11 < 1.0.0-rc.1`"
      - "`1.0.0-alpha.1 < 1.0.0-alpha < 1.0.0-beta.2 < 1.0.0-beta.11 < 1.0.0-rc.1 < 1.0.0`"
    answer: 0
    explain: "Pre-release asosiy versiyadan past, shuning uchun `1.0.0-rc.1 < 1.0.0`. Pre-release ichidagi nuqta bilan ajratilgan identifikatorlar chapdan o'ngga solishtiriladi, raqamlilar son sifatida (2 < 11), satr sifatida emas. Qolgani teng bo'lsa, identifikatorlari ko'proq pre-release katta (`alpha < alpha.1`). Build metadata (`+...`) precedence'ga umuman kirmaydi: `1.0.0+build.9` va `1.0.0+build.1` teng."
  - q: "Servis `0.8.4` versiyada. `feat!: ...` commit'idan keyin laboratoriyadagi `ops.semver.nextVersion` default bo'yicha nima beradi va `bumpMinorPreMajor: true` nimani o'zgartiradi?"
    options:
      - "`0.8.5` beradi (0.x da hammasi patch); bayroq esa uni `0.9.0` ga o'zgartiradi"
      - "`null` beradi (0.x da release yo'q); bayroq esa release'ni yoqib, `0.9.0` qiladi"
      - "`0.9.0` beradi (0.x da minor); bayroq esa breaking change'ni `1.0.0` qiladi"
      - "`1.0.0` beradi; bayroq 0.x da breaking change'ni minor qiladi, ya'ni `0.9.0`"
    answer: 3
    explain: "Spetsifikatsiya 0.y.z da barqarorlikni va'da qilmaydi, shuning uchun asboblar farq qiladi. Laboratoriya (semantic-release va release-please default'i) breaking change'da major beradi, ya'ni 1.0.0'ga o'tadi. Ko'p loyihalar 1.0.0 gacha minor'ni breaking uchun ishlatadi: `bumpMinorPreMajor` shuni yoqadi. Jamoada qaysi biri qabul qilinganini oldindan kelishing."
  - q: "Jamoa `perf: indeks qo'shildi` commit'ini patch release deb hisoblaydi. Bu Conventional Commits spetsifikatsiyasidanmi?"
    options:
      - "Ha, spetsifikatsiya ruxsat etilgan barcha turlarni aniq versiya darajasi bilan bog'laydi"
      - "Yo'q: u `feat`, `fix` va breaking change'ni bog'laydi, `perf` darajasi esa asbob sozlamasi"
      - "Yo'q: spetsifikatsiya `perf` turini release chiqarmaydigan tur deb aniq belgilab qo'ygan"
      - "Ha, spetsifikatsiya `perf`ni PATCH deb belgilaydi, lekin 1.0.0 dan keyingi versiyalarda"
    answer: 1
    explain: "Spetsifikatsiya `feat` va `fix` dan boshqa turlarni belgilamaydi, ro'yxatni (build, chore, ci, docs, perf, refactor, test) asboblar va Angular konvensiyasi beradi. Shuning uchun release asbobining sozlamasini hujjatlashtiring: laboratoriya va ko'p asbob `perf`ni patch qiladi."
  - q: "`v1.4.2` tag'i push qilingandan keyin ichida xato topildi. Kollega `git tag -f v1.4.2 <yangi commit>` va force push taklif qildi. Nega bu yomon fikr?"
    options:
      - "Git push qilingan tag'ni hatto force bilan ham o'zgartirishga ruxsat bermaydi"
      - "Annotated tag'ni siljitib bo'lmaydi, avval uni lightweight tag'ga aylantirish kerak"
      - "Tag'ni siljitish commit SHA'larini qayta yozib, main tarixini buzib yuboradi"
      - "Chiqarilgan versiya o'zgarmasligi shart, tuzatish `1.4.3` bo'ladi"
    answer: 3
    explain: "Texnik jihatdan force bilan tag'ni siljitish mumkin, shuning uchun xavfli: kesh va artifact'lar eski kodni saqlaydi, takrorlanuvchanlik buziladi. Raqam arzon, ishonch qimmat. Qayta chiqarish bilan to'g'rilash: yangi patch versiya."
  - q: "Changelog'ni `git log` chiqishidan avtomatik yig'ib, bevosita CHANGELOG.md ga yozish taklif qilindi. Keep a Changelog tamoyillariga ko'ra bunda nima yetishmaydi?"
    options:
      - "Changelog odamlar uchun: foydalanuvchiga ko'rinadigan o'zgarishlar saralanishi shart"
      - "Changelog tag nomlaridan iborat bo'lishi kerak, commit matnlari unga kirmaydi"
      - "Changelog'da sana bo'lmasligi kerak, `git log` esa har bir yozuvga sana qo'shib beradi"
      - "Hech narsa yetishmaydi: Keep a Changelog `git log` dump'ini to'liq changelog deb biladi"
    answer: 0
    explain: "Keep a Changelog: changelog odamlar uchun, mashinalar uchun emas, va git log dump'i emas. Conventional Commits asosidagi generatsiya (laboratoriyadagi `changelog`) `chore` va `docs`ni tashlab, `feat` va `fix`ni guruhlaydi, shuning uchun yaxshi boshlang'ich, lekin xabarlar mijoz tiliga mos yozilishi kerak."
  - q: "`package.json`da `\"fastify\": \"^5.0.0\"`, `package-lock.json`da 5.0.0 yozilgan, registry'da 5.6.1 bor. CI'da `npm ci` ishlaydi. Qaysi versiya o'rnatiladi va nega?"
    options:
      - "5.6.1: `^5.0.0` range'i ichidagi eng yangi versiya har o'rnatishda tanlanadi"
      - "5.6.0: `npm ci` range ichidagi oxirgi minor versiyaning birinchi patch'ini oladi"
      - "5.0.0: `npm ci` range ichidagi yangisini emas, lockfile'dagi aniq versiyani o'rnatadi"
      - "O'rnatish xato bilan to'xtaydi, chunki `^5.0.0` range'i va lockfile'dagi 5.0.0 farq qiladi"
    answer: 2
    explain: "Range 'ruxsat etilgan oraliq', lockfile esa 'tanlangan aniq versiya'. `npm ci` lockfile bo'yicha ishlaydi va faqat `package.json` bilan lockfile bir-biriga zid bo'lsagina (masalan lockfile range'ga mos kelmasa) xato beradi. 5.0.0 `^5.0.0` ga mos, shuning uchun xato yo'q."
task:
  title: "Commit'lardan keyingi versiyani hisoblash"
  prompt: |
    `nextVersion(current, messages)` funksiyasini yozing: `current` (`"1.4.2"`) va commit xabarlari ro'yxatidan keyingi versiyani qaytaring, release kerak bo'lmasa `null`.

    - `feat` -> minor, `fix` va `perf` -> patch.
    - Sarlavhada `!` (`feat(api)!: ...`) yoki xabarda `BREAKING CHANGE:` (yoki `BREAKING-CHANGE:`) qatori bo'lsa -> major.
    - Eng yuqori daraja yutadi. Oshirilganda pastki raqamlar nolga tushadi (`1.4.2` + minor = `1.5.0`).
    - `docs`, `chore` va Conventional Commits formatiga mos kelmagan xabarlar versiyani o'zgartirmaydi.

    Starter `!` va BREAKING CHANGE'ni ko'rmaydi va minor'dan keyin patch'ni nolga tushirmaydi. Testlar `ops.semver.nextVersion` bilan tasodifiy ro'yxatlarda solishtiradi.
  lang: ts
  starter: |
    // commit xabarlariga qarab keyingi versiyani hisoblang. Release kerak bo'lmasa null qaytaring.
    //   feat -> minor, fix va perf -> patch, `!` yoki "BREAKING CHANGE:" -> major; boshqa turlar versiyani o'zgartirmaydi.
    //   Eng yuqori daraja yutadi. Conventional Commits formatiga mos kelmagan xabar e'tiborga olinmaydi.
    function nextVersion(current: string, messages: string[]): string | null {
      const [maj, min, pat] = current.split(".").map(Number);
      let level: "major" | "minor" | "patch" | null = null;
      for (const msg of messages) {
        const m = msg.match(/^(\w+)(\([^)]*\))?: /); // TODO: `!` va BREAKING CHANGE footer
        if (!m) continue;
        if (m[1] === "feat" && level !== "major") level = "minor";
        else if (m[1] === "fix" && !level) level = "patch";
      }
      if (level === "major") return `${maj + 1}.0.0`;
      if (level === "minor") return `${maj}.${min + 1}.${pat}`; // TODO: patch nolga tushishi kerak
      if (level === "patch") return `${maj}.${min}.${pat + 1}`;
      return null;
    }

    console.log(nextVersion("1.4.2", ["fix: a", "feat(api): b"]));
    console.log(nextVersion("1.4.2", ["feat(api)!: c"]));
  solution: |
    // commit xabarlariga qarab keyingi versiyani hisoblang. Release kerak bo'lmasa null qaytaring.
    //   feat -> minor, fix va perf -> patch, `!` yoki "BREAKING CHANGE:" -> major; boshqa turlar versiyani o'zgartirmaydi.
    //   Eng yuqori daraja yutadi. Conventional Commits formatiga mos kelmagan xabar e'tiborga olinmaydi.
    function nextVersion(current: string, messages: string[]): string | null {
      const [maj, min, pat] = current.split(".").map(Number);
      const rank = { patch: 1, minor: 2, major: 3 } as const;
      let level: keyof typeof rank | null = null;
      for (const msg of messages) {
        const m = msg.match(/^(\w+)(\([^)]*\))?(!)?: /);
        if (!m) continue;
        const breaking = !!m[3] || /^BREAKING[ -]CHANGE: /m.test(msg);
        const l = breaking ? "major" : m[1] === "feat" ? "minor" : m[1] === "fix" || m[1] === "perf" ? "patch" : null;
        if (l && (!level || rank[l] > rank[level])) level = l;
      }
      if (level === "major") return `${maj + 1}.0.0`;
      if (level === "minor") return `${maj}.${min + 1}.0`;
      if (level === "patch") return `${maj}.${min}.${pat + 1}`;
      return null;
    }

    console.log(nextVersion("1.4.2", ["fix: a", "feat(api): b"]));
    console.log(nextVersion("1.4.2", ["feat(api)!: c"]));
  solutionNotes: |
    - Darajalarni tartibga solish (`rank`) har xabarni mustaqil ko'rib, eng yuqorisini saqlash imkonini beradi: natija xabarlar tartibiga bog'liq emas.
    - Breaking change ikki joydan keladi: sarlavhadagi `!` va tanadagi `BREAKING CHANGE:` footer. Regex'dagi `m` bayrog'i footer'ni xabarning istalgan qatorida topadi.
    - SemVer: yuqori raqam oshganda pastkilari nolga qaytadi, shuning uchun `1.4.2` + minor = `1.5.0`, `1.5.2` emas.
    - `perf` ni patch qilish Conventional Commits spetsifikatsiyasida emas, asboblar konvensiyasida. Jamoangiz qoidasini tekshiring va hujjatlashtiring.
  checklist:
    - "`feat` minor, `fix` va `perf` patch, `docs` va `chore` release talab qilmaydi"
    - "`!` va `BREAKING CHANGE:` major beradi"
    - "Eng yuqori daraja yutadi, tartib ahamiyatsiz"
    - "Yuqori raqam oshganda pastkilari nolga tushadi"
---

## Muammo

`ingest-api` ning ikkita mijozi bor: mobil ilova va `dashboard`. Backend jamoasi `/v1/points` endpoint'ining javob formatini o'zgartirib, uni oddiy "yangi versiya 1.5" sifatida chiqardi. Dashboard bir kunda sindi, chunki u `1.x` ichida hech narsa buzilmaydi deb hisoblagan edi. Boshqa kuni `worker` ning `queue-client` kutubxonasi `0.2` dan `0.3` ga yangilandi va `npm install` uni o'zi tortdi: navbat o'qishi to'xtadi. Jamoa rollback qilmoqchi bo'lganda "1.4" qaysi commit ekanini hech kim bilmasdi: tag'lar qo'lda va bir-biriga mos emas edi (`v1.4`, `1.4.1`, `release-1.4.2-final`). CHANGELOG.md esa uch oy oldin to'xtagan.

Versiya raqami shartnoma: u yangilanganda nima buzilishi mumkinligini aytadi. Raqam tartibsiz qo'yilsa, ham mijozlar, ham avtomatlashtirish (rollback, dependency yangilash, release notes) ishlamaydi. Bu dars SemVer qoidalarini, npm range'larining haqiqiy chegaralarini, commit xabaridan versiyani avtomatik hisoblashni va changelog yuritishni real git va npm bilan, keyin laboratoriyada ko'rsatadi.

## Asosiy g'oya

### Semantic Versioning 2.0.0

SemVer `MAJOR.MINOR.PATCH` formatini va ularni oshirish qoidalarini belgilaydi. Avval "public API" e'lon qilinadi (kutubxona uchun funksiyalar, `ingest-api` uchun HTTP endpoint'lari va ularning javob sxemalari, `worker` navbat formati). Keyin:

- **PATCH** - orqaga mos (backward compatible) xato tuzatish.
- **MINOR** - orqaga mos yangi imkoniyat. Public API'ning biror qismi eskirgan (deprecated) deb belgilansa ham MINOR oshadi.
- **MAJOR** - orqaga mos bo'lmagan o'zgarish.
- Yuqori raqam oshganda pastkilari nolga qaytadi: `1.4.2` dan minor `1.5.0` bo'ladi.
- `0.y.z` - boshlang'ich rivojlanish. Har narsa istalgan vaqtda o'zgarishi mumkin, public API barqaror deb hisoblanmaydi.
- Chiqarilgan versiyaning mazmuni o'zgarmasligi shart. Har qanday o'zgarish yangi versiya sifatida chiqadi.

Pre-release `1.0.0-rc.1` kabi tire bilan yoziladi va tegishli oddiy versiyadan **past** turadi. Build metadata `1.0.0+build.7` plyus bilan yoziladi va precedence'da umuman hisobga olinmaydi: `1.0.0+a` va `1.0.0+b` teng.

Precedence (tartib) qoidasi: avval major, minor, patch son sifatida solishtiriladi (`1.10.0 > 1.9.0`). Teng bo'lsa pre-release ko'rib chiqiladi: pre-release yo'q versiya kattaroq. Ikkala pre-release bo'lsa, nuqta bilan ajratilgan identifikatorlar chapdan o'ngga solishtiriladi: faqat raqamlilar son sifatida, harf bor identifikatorlar ASCII tartibida, raqamli identifikator harfli identifikatordan past, va hamma oldingi identifikatorlar teng bo'lsa identifikatorlari ko'proq bo'lgan versiya katta.

### npm range'lari

`package.json`dagi `"fastify": "^5.0.0"` ruxsat etilgan oraliq, tanlangan versiya emas. npm (`semver` paketi) shu oraliqlarni quyidagicha ochadi:

| Yozuv | Ma'nosi | Misol |
|---|---|---|
| `^1.2.3` | chap nolga teng bo'lmagan raqamni o'zgartirmaydi | `>=1.2.3 <2.0.0` |
| `^0.2.3` | 0.x da minor major o'rnida | `>=0.2.3 <0.3.0` |
| `^0.0.3` | faqat patch ham o'zgarmaydi | `>=0.0.3 <0.0.4` |
| `~1.2.3` | patch darajasidagi yangilanishlar | `>=1.2.3 <1.3.0` |
| `1.2.x` | x-range | `>=1.2.0 <1.3.0` |
| `1.2.3 - 2.3.4` | hyphen range | `>=1.2.3 <=2.3.4` |

Pre-release versiya range'ga faqat range'ning o'zida shu `major.minor.patch` kortejli pre-release bo'lsa kiradi, yoki `includePrerelease` yoqilgan bo'lsa. Shuning uchun `^2.0.0` `2.0.1-rc.1` ni o'tkazmaydi.

Lockfile (`package-lock.json`) esa tanlangan aniq versiyalarni yozadi. `npm ci` lockfile bo'yicha o'rnatadi (22-darsda), `npm install` va `npm update` esa range ichida yangiroq versiyani tanlab, lockfile'ni o'zgartirishi mumkin. Dependency yangilash va supply chain bilan bog'liqlik 38-darsda.

### Conventional Commits

Commit xabari tuzilmasi: `<type>[(scope)][!]: <description>`, ixtiyoriy tana va footer'lar. Spetsifikatsiya SemVer bilan bog'laydi: `feat` - MINOR, `fix` - PATCH, breaking change (`!` yoki footer'da `BREAKING CHANGE: ...`) - MAJOR. Boshqa turlar (`docs`, `chore`, `refactor`, `test`, `ci`, `build`, `perf`) ruxsat etilgan, lekin ularga versiya darajasini berish spetsifikatsiyada yo'q: bu asbob sozlamasi.

Foydasi mexanik: xabar tuzilmali bo'lsa, release asbobi (semantic-release, release-please) commit tarixidan keyingi versiyani va changelog'ni o'zi hisoblaydi. Narxi: jamoa formatga amal qilishi kerak va xabarlarni majburan tekshirish (commit-msg hook, PR sarlavhasi CI'da, 36-dars) foydali.

### Changelog

Keep a Changelog tamoyillari: changelog odamlar uchun, mashinalar uchun emas. Git log dump'i changelog emas. Eng yangi versiya tepada, har versiyaning sanasi (ISO 8601), o'zgarishlar turlari bo'yicha guruhlanadi: Added, Changed, Deprecated, Removed, Fixed, Security. Tepada hali chiqmagan o'zgarishlar uchun `Unreleased` bo'limi.

## Chuqurroq: servis va kutubxona uchun versiya

Kutubxona uchun public API aniq: funksiya imzolari va xatti-harakat. Mijoz o'zi qaysi versiyani olishini tanlaydi, shuning uchun SemVer shartnoma sifatida ishlaydi. Servis (`ingest-api`) uchun esa mijozlar versiyani tanlamaydi: production'da bitta versiya ishlaydi. Servisning public API'si HTTP shartnomasi (endpoint'lar, maydonlar, status kodlar) va u bilan bog'langan narsalar: navbat xabarlari formati, ma'lumotlar bazasi sxemasi (41-dars). Servis versiyasi ikki maqsadda kerak: "production'da aynan qaysi kod?" (tag va image tag, 39-dars) va "buzuvchi o'zgarish chiqdimi?" (MAJOR). Ko'p servis jamoalari API versiyasini (`/v1`, `/v2`) ilova versiyasidan ajratadi.

**Tag'lar.** Release git tag bilan belgilanadi: `v1.4.2`. Annotated tag (`git tag -a`) muallif, sana va xabarni saqlaydi va `git describe` standart holatda faqat ularni ko'radi (lightweight tag uchun `--tags` kerak). `git describe --tags` joriy commit'ni eng yaqin tag'dan boshlab ifodalaydi: `v1.4.2-4-g56c4b12` degani "v1.4.2 dan 4 commit keyin, SHA 56c4b12". Bu build'ga yozib qo'yiladigan qulay versiya satri.

**Qaysi daraja.** Qaror qo'lda emas, shartnoma bo'yicha: javobdan maydon olib tashlash, maydon turini o'zgartirish, majburiy parametr qo'shish - MAJOR. Yangi ixtiyoriy maydon yoki endpoint - MINOR. Ichki xato tuzatish - PATCH. Eskirtirish (deprecation) MINOR bilan e'lon qilinadi va keyingi MAJOR'da olib tashlanadi: mijozlarga o'tish uchun vaqt qoladi. Kutilmagan buzuvchi o'zgarishlarni integration va e2e testlar ushlaydi (35-dars).

**Pre-release.** `2.0.0-rc.1` kabi versiyalar mijozlarga haqiqiy chiqishdan oldin sinab ko'rish imkonini beradi va hech kimning `^1.x` range'iga tushmaydi. Servislarda pre-release o'rniga staging muhiti va feature flag ishlatiladi (5 va 83-darslar).

## Misol: real asboblar va laboratoriya

### Real: tag'dan keyingi versiyani hisoblash

Quyidagi `release.mjs` haqiqiy git tarixidan oxirgi tag'ni topadi, undan keyingi commit xabarlarini o'qiydi, eng yuqori darajani aniqlaydi va npm'ning `semver` paketi (7.8.5) bilan keyingi versiyani chiqaradi. U Conventional Commits asosida ishlaydigan release asboblari qiladigan ishning eng kichik ko'rinishi.

```ts
import { execFileSync } from "node:child_process";
import semver from "semver";

const git = (...a) => execFileSync("git", a, { encoding: "utf8" }).trim();
const last = git("describe", "--tags", "--abbrev=0");
const msgs = git("log", `${last}..HEAD`, "--format=%B%x00").split("\0").map((s) => s.trim()).filter(Boolean);

const rank = { patch: 1, minor: 2, major: 3 };
let level = null;
for (const m of msgs) {
  const h = m.match(/^(\w+)(\([^)]*\))?(!)?: /);
  if (!h) continue;
  const l = h[3] || /^BREAKING[ -]CHANGE: /m.test(m) ? "major" : h[1] === "feat" ? "minor" : ["fix", "perf"].includes(h[1]) ? "patch" : null;
  if (l && (!level || rank[l] > rank[level])) level = l;
}
console.log(`${last}: ${msgs.length} commit, daraja=${level ?? "yo'q"}, keyingi=${level ? "v" + semver.inc(last, level) : "-"}`);
```

Shu skriptni tag qo'yilgan repo'da, commit qo'shib borib ishga tushiramiz. Oxirida `git describe`.

```bash
export GIT_AUTHOR_NAME=Dev GIT_AUTHOR_EMAIL=dev@example.com GIT_COMMITTER_NAME=Dev GIT_COMMITTER_EMAIL=dev@example.com
cd /tmp/l4 && git init -q -b main && echo 1 > a && git add a release.mjs 2>/dev/null; git commit -q -m "feat: ingest-api" && git tag -a v1.4.2 -m "release 1.4.2"
echo 2 > a; git commit -q -am "docs: README yangilandi"
echo 3 > a; git commit -q -am "fix(worker): navbatdagi xabarni ikki marta o'qish"
node release.mjs
echo 4 > a; git commit -q -am "feat(api): POST /batch endpoint"
node release.mjs
echo 5 > a; git commit -q -am "feat(api)!: /v1/points olib tashlandi" -m "BREAKING CHANGE: mijozlar /v2/points ga o'tishi kerak"
node release.mjs
git describe --tags
git tag -a v2.0.0 -m "release 2.0.0" && git describe --tags
```

```text
v1.4.2: 2 commit, daraja=patch, keyingi=v1.4.3
v1.4.2: 3 commit, daraja=minor, keyingi=v1.5.0
v1.4.2: 4 commit, daraja=major, keyingi=v2.0.0
v1.4.2-4-g56c4b12
v2.0.0
```

`docs:` commit'i hisobga tushmaydi, `fix` patch, `feat` minor, `feat!` va `BREAKING CHANGE` footer'i major berdi: har bosqichda eng yuqori daraja yutdi. `v1.4.2-4-g56c4b12` ichidagi `g` va SHA har repo'da farq qiladi. Tag qo'yilgach `git describe` faqat `v2.0.0` ni ko'rsatadi.

`npm version` esa shu ishning qo'lda variantini bajaradi: `package.json` dagi versiyani oshiradi, commit yaratadi va tag qo'yadi.

```bash
export GIT_AUTHOR_NAME=Dev GIT_AUTHOR_EMAIL=dev@example.com GIT_COMMITTER_NAME=Dev GIT_COMMITTER_EMAIL=dev@example.com
rm -rf /tmp/l4n && mkdir /tmp/l4n && cd /tmp/l4n && git init -q -b main
echo '{ "name": "ingest-api", "version": "1.4.2" }' > package.json
git add . && git commit -q -m "chore: init" && git tag -a v1.4.2 -m "1.4.2"
npm version minor -m "release: %s"
git log --oneline --decorate -2
git tag -l
```

```text
v1.5.0
17ec6d5 (HEAD -> main, tag: v1.5.0) release: 1.5.0
13718db (tag: v1.4.2) chore: init
v1.4.2
v1.5.0
```

### Real: range'larning haqiqiy chegaralari

Xuddi shu range'larni haqiqiy `semver` paketida tekshiramiz.

```ts
import semver from "semver";

const rs = ["^1.2.3", "~1.2.3", "^0.2.3", "^0.0.3", "1.2.x", ">=1.2.7 <1.3.0", "1.2.3 - 2.3.4", "^1.2.3-beta.2"];
for (const r of rs) console.log(r.padEnd(16), new semver.Range(r).range);
const avail = ["1.2.3", "1.2.9", "1.3.0", "1.9.9", "2.0.0", "2.0.1-rc.1", "0.2.3", "0.2.9", "0.3.0"];
console.log("^1.2.3 ->", semver.maxSatisfying(avail, "^1.2.3"), " ~1.2.3 ->", semver.maxSatisfying(avail, "~1.2.3"), " ^0.2.3 ->", semver.maxSatisfying(avail, "^0.2.3"));
console.log(semver.satisfies("2.0.1-rc.1", "^2.0.0"), semver.satisfies("2.0.1-rc.1", "^2.0.0", { includePrerelease: true }));
```

```text
^1.2.3           >=1.2.3 <2.0.0-0
~1.2.3           >=1.2.3 <1.3.0-0
^0.2.3           >=0.2.3 <0.3.0-0
^0.0.3           >=0.0.3 <0.0.4-0
1.2.x            >=1.2.0 <1.3.0-0
>=1.2.7 <1.3.0   >=1.2.7 <1.3.0
1.2.3 - 2.3.4    >=1.2.3 <=2.3.4
^1.2.3-beta.2    >=1.2.3-beta.2 <2.0.0-0
^1.2.3 -> 1.9.9  ~1.2.3 -> 1.2.9  ^0.2.3 -> 0.2.9
false true
```

Yuqori chegaradagi `<2.0.0-0` `2.0.0` ning hamma pre-release'larini ham chiqarib tashlaydi: `2.0.0-rc.1` versiyasi `2.0.0-0` dan katta, shuning uchun u `^1.2.3` oralig'iga kirmaydi. Oxirgi qator: `2.0.1-rc.1` `^2.0.0` ga tushmaydi, `includePrerelease` bilan tushadi.

### Laboratoriyada: precedence

`ops.semver` shu qoidalarni modellaydi (node-semver bilan hamma juftlik bo'yicha solishtirilgan).

```ops run
// SemVer 2.0.0: precedence qoidalari (semver.org 11-band misoli)
const vs = ["1.0.0", "1.0.0-rc.1", "1.0.0-beta.11", "1.0.0-beta.2", "1.0.0-beta", "1.0.0-alpha.beta", "1.0.0-alpha.1", "1.0.0-alpha", "0.9.9"];
console.log(ops.semver.sort(vs).join("  <  "));
const S = ops.semver;
console.log("build metadata e'tiborga olinmaydi:", S.compare("1.0.0+a", "1.0.0+b"), S.eq("1.0.0+a", "1.0.0"));
console.log("2.1.0 > 2.0.9:", S.gt("2.1.0", "2.0.9"), " 1.10.0 > 1.9.0:", S.gt("1.10.0", "1.9.0"), " (satr sifatida:", "1.10.0" > "1.9.0", ")");
console.log("inc:", ["patch", "minor", "major", "prerelease"].map((t) => `${t}=${S.inc("1.4.2", t, "rc")}`).join(" "));
console.log("rc.1 dan keyin:", S.inc("1.5.0-rc.1", "prerelease"), S.inc("1.5.0-rc.1", "patch"), S.inc("1.5.0-rc.1", "minor"));
```

```text
0.9.9  <  1.0.0-alpha  <  1.0.0-alpha.1  <  1.0.0-alpha.beta  <  1.0.0-beta  <  1.0.0-beta.2  <  1.0.0-beta.11  <  1.0.0-rc.1  <  1.0.0
build metadata e'tiborga olinmaydi: 0 true
2.1.0 > 2.0.9: true  1.10.0 > 1.9.0: true  (satr sifatida: false )
inc: patch=1.4.3 minor=1.5.0 major=2.0.0 prerelease=1.4.3-rc.0
rc.1 dan keyin: 1.5.0-rc.2 1.5.0 1.5.0
```

Pre-release tartibi chapdan o'ngga: `alpha < alpha.1 < alpha.beta` (kam identifikatorli kichik, raqam harfdan past), `beta.2 < beta.11` (son sifatida). `1.10.0 > 1.9.0`, satr sifatida esa teskari. `inc` bilan `rc.1` dan `prerelease` `rc.2` ni beradi, `patch` yoki `minor` esa pre-release'ni "tugatib" `1.5.0` ni beradi (`1.5.0-rc.1` allaqachon 1.5.0 ning yo'lidagi pre-release).

### Laboratoriyada: range'lar va 0.x tuzog'i

```ops run
// npm range'lari: ^ va ~ ning haqiqiy chegaralari
const S = ops.semver;
const rs = ["^1.2.3", "~1.2.3", "^0.2.3", "^0.0.3", "1.2.x", ">=1.2.7 <1.3.0", "1.2.3 - 2.3.4", "^1.2.3-beta.2"];
ops.table(rs.map((r) => ({ range: r, chegara: S.explain(r) })));
const avail = ["1.2.3", "1.2.9", "1.3.0", "1.9.9", "2.0.0", "2.0.1-rc.1", "0.2.3", "0.2.9", "0.3.0"];
console.log("^1.2.3 ->", S.maxSatisfying(avail, "^1.2.3"), " ~1.2.3 ->", S.maxSatisfying(avail, "~1.2.3"), " ^0.2.3 ->", S.maxSatisfying(avail, "^0.2.3"));
console.log("prerelease:", S.satisfies("2.0.1-rc.1", "^2.0.0"), S.satisfies("2.0.1-rc.1", "^2.0.0", { includePrerelease: true }), S.satisfies("1.2.4-beta.1", "^1.2.3-beta.2"), S.satisfies("1.2.3-beta.4", "^1.2.3-beta.2"));
```

```text
 range          | chegara
----------------+-------------------------
 ^1.2.3         | >=1.2.3 <2.0.0-0
 ~1.2.3         | >=1.2.3 <1.3.0-0
 ^0.2.3         | >=0.2.3 <0.3.0-0
 ^0.0.3         | >=0.0.3 <0.0.4-0
 1.2.x          | >=1.2.0 <1.3.0-0
 >=1.2.7 <1.3.0 | >=1.2.7 <1.3.0
 1.2.3 - 2.3.4  | >=1.2.3 <=2.3.4
 ^1.2.3-beta.2  | >=1.2.3-beta.2 <2.0.0-0
^1.2.3 -> 1.9.9  ~1.2.3 -> 1.2.9  ^0.2.3 -> 0.2.9
prerelease: false true false true
```

Chegaralar real `semver` paketi chiqishi bilan bir xil. `^1.2.3` mavjud versiyalardan `1.9.9` ni, `~1.2.3` `1.2.9` ni, `^0.2.3` esa `0.2.9` ni oladi (`0.3.0` emas). Ikki pre-release qoidasiga e'tibor bering: `1.2.4-beta.1` `^1.2.3-beta.2` ga tushmaydi (boshqa kortej), `1.2.3-beta.4` tushadi (range'ning o'zida shu kortejli pre-release bor).

### Laboratoriyada: commit'lardan versiya va changelog

```ops run
// Conventional Commits -> keyingi versiya va changelog
const log = [
  "fix(worker): navbatdagi xabarni ikki marta o'qish",
  "feat(api): POST /batch endpoint",
  "docs: README yangilandi",
  "perf(db): trek jadvaliga indeks",
  "feat(api)!: /v1/points olib tashlandi\n\nBREAKING CHANGE: mijozlar /v2/points ga o'tishi kerak",
  "chore: dependency yangilash",
];
const S = ops.semver;
console.log("1.4.2 + hammasi   ->", S.nextVersion("1.4.2", log));
console.log("1.4.2 + breaking'siz ->", S.nextVersion("1.4.2", log.filter((m) => !m.includes("!:"))));
console.log("1.4.2 + faqat docs/chore ->", S.nextVersion("1.4.2", ["docs: x", "chore: y"]));
console.log("0.3.1 + breaking  ->", S.nextVersion("0.3.1", ["feat!: x"]), " bumpMinorPreMajor bilan:", S.nextVersion("0.3.1", ["feat!: x"], { bumpMinorPreMajor: true }));
console.log("releaseType:", S.releaseType(["fix: a", "feat: b"]));
console.log(S.changelog("2.0.0", log.map((message, i) => ({ message, id: "a1b2c3" + i })), { date: "2026-12-16" }));
```

```text
1.4.2 + hammasi   -> 2.0.0
1.4.2 + breaking'siz -> 1.5.0
1.4.2 + faqat docs/chore -> null
0.3.1 + breaking  -> 1.0.0  bumpMinorPreMajor bilan: 0.4.0
releaseType: minor
## 2.0.0 (2026-12-16)

### BREAKING CHANGES

* **api:** mijozlar /v2/points ga o'tishi kerak

### Features

* **api:** POST /batch endpoint (a1b2c31)
* **api:** /v1/points olib tashlandi (a1b2c34)

### Bug Fixes

* **worker:** navbatdagi xabarni ikki marta o'qish (a1b2c30)

### Performance Improvements

* **db:** trek jadvaliga indeks (a1b2c33)

```

Breaking commit bor bo'lsa `1.4.2` dan `2.0.0` chiqadi, usiz `feat` uchun `1.5.0`. Faqat `docs` va `chore` bo'lsa `null`: release kerak emas. `0.3.1` da breaking commit default bo'yicha `1.0.0` beradi, `bumpMinorPreMajor` bilan esa `0.4.0`: 0.x da qaysi qoidani tanlash jamoa qarori. Changelog `BREAKING CHANGES` ni tepaga chiqaradi, `feat` va `fix`ni guruhlaydi, `chore` ni tashlaydi. Bu yaxshi qoralama, lekin Keep a Changelog ma'nosida odam ko'zdan kechirishi kerak.

### Mashq: keyingi versiya

`nextVersion` ni o'zingiz yozing. Starter `!` va `BREAKING CHANGE`ni ko'rmaydi, minor'dan keyin patch'ni nolga tushirmaydi.

```ops run
// commit xabarlariga qarab keyingi versiyani hisoblang. Release kerak bo'lmasa null qaytaring.
//   feat -> minor, fix va perf -> patch, `!` yoki "BREAKING CHANGE:" -> major; boshqa turlar versiyani o'zgartirmaydi.
//   Eng yuqori daraja yutadi. Conventional Commits formatiga mos kelmagan xabar e'tiborga olinmaydi.
function nextVersion(current: string, messages: string[]): string | null {
  const [maj, min, pat] = current.split(".").map(Number);
  let level: "major" | "minor" | "patch" | null = null;
  for (const msg of messages) {
    const m = msg.match(/^(\w+)(\([^)]*\))?: /); // TODO: `!` va BREAKING CHANGE footer
    if (!m) continue;
    if (m[1] === "feat" && level !== "major") level = "minor";
    else if (m[1] === "fix" && !level) level = "patch";
  }
  if (level === "major") return `${maj + 1}.0.0`;
  if (level === "minor") return `${maj}.${min + 1}.${pat}`; // TODO: patch nolga tushishi kerak
  if (level === "patch") return `${maj}.${min}.${pat + 1}`;
  return null;
}

console.log(nextVersion("1.4.2", ["fix: a", "feat(api): b"]));
console.log(nextVersion("1.4.2", ["feat(api)!: c"]));
```

```ops test
check("fix: patch oshadi (1.4.2 -> 1.4.3)", () => nextVersion("1.4.2", ["fix: crash"]) === "1.4.3");
check("feat: minor oshadi va patch nolga tushadi (1.4.2 -> 1.5.0)", () => nextVersion("1.4.2", ["feat: x"]) === "1.5.0");
check("`!` belgisi major beradi (2.3.9 -> 3.0.0)", () => nextVersion("2.3.9", ["feat(api)!: yangi format"]) === "3.0.0");
check("BREAKING CHANGE footer major beradi", () => nextVersion("1.4.2", ["fix: x\n\nBREAKING CHANGE: javob formati o'zgardi"]) === "2.0.0");
check("docs va chore release talab qilmaydi", () => nextVersion("1.4.2", ["docs: a", "chore: b", "Merge branch x"]) === null);
check("eng yuqori daraja yutadi, tartib ahamiyatsiz", () =>
  nextVersion("1.4.2", ["feat: a", "fix: b"]) === "1.5.0" && nextVersion("1.4.2", ["fix: b", "feat: a"]) === "1.5.0" &&
  nextVersion("1.4.2", ["fix: b", "feat!: z", "feat: a"]) === "2.0.0");
check("tasodifiy ro'yxatlarda ops.semver.nextVersion bilan bir xil", () => {
  const rnd = ops.prng(11);
  const pool = ["fix: a", "feat: b", "perf(db): c", "docs: d", "refactor!: e", "chore: f", "feat(api): g", "fix(x): h\n\nBREAKING CHANGE: i", "wip"];
  for (let i = 0; i < 40; i++) {
    const msgs = Array.from({ length: 1 + Math.floor(rnd() * 4) }, () => pool[Math.floor(rnd() * pool.length)]);
    const cur = `${1 + Math.floor(rnd() * 3)}.${Math.floor(rnd() * 5)}.${Math.floor(rnd() * 5)}`;
    if (nextVersion(cur, msgs) !== ops.semver.nextVersion(cur, msgs)) return false;
  }
  return true;
});
```

## Qachon qo'llamaslik kerak

- **SemVer sinashi mumkin bo'lmagan "public API" da yolg'on va'da.** API hujjatlashtirilmagan bo'lsa, qaysi o'zgarish buzuvchi ekanini hech kim bilmaydi. Avval shartnomani yozing (OpenAPI, contract test), keyin raqam.
- **Hamma ichki servis uchun qat'iy SemVer shart emas.** Faqat bitta jamoa iste'mol qiladigan va har deploy'da birga yangilanadigan servisda MAJOR/MINOR ajratish ko'p vaqt oladi. Ba'zi jamoalar `build raqami` yoki sana (`2026.12.16`, CalVer) va git SHA bilan chegaralanadi. Eng muhimi: har artifact'ni aniq commit bilan bog'lash.
- **Conventional Commits majburlanmagan jamoada.** Formatga amal qilmasa, avtomatik versiya noto'g'ri hisoblanadi. PR sarlavhasi va squash bilan format yagona joyda tekshiriladi (3-dars): faqat squash commit xabari ahamiyatli bo'ladi.
- **Caret hammaga bir xil emas.** `^` ko'pchilik jamoalar uchun yetarli, lekin 0.x kutubxonalarda yoki sezgir infratuzilma bog'liqliklarida (ma'lumotlar bazasi driveri) aniq versiya yoki `~` va lockfile'ni qattiq nazorat qilish kerak.
- **Changelog va release notes bir narsa emas.** Changelog loyihaning to'liq tarixi, release notes esa joriy chiqishning mijozga yo'nalgan qisqa tavsifi. Avtomatik generatsiya ikkalasini xom holda bermaydi.

## Production'da

- Har production deploy aniq tag yoki commit SHA bilan bog'langan bo'lsin. `git describe --tags` natijasini build vaqtida image labeliga yoki `/version` endpoint'iga yozing: rollback paytida "hozir qaysi kod" savoliga bir qatorda javob bo'ladi.
- Tag'lar annotated va o'zgarmas: tag himoyasi (protected tags) yoki rulesets bilan force push taqiqlanadi. Xato chiqqan versiya o'rniga yangi patch.
- Lockfile'ni commit qiling, CI'da `npm ci` ishlating. Range'larni o'zgartiruvchi PR'lar alohida (Dependabot, 38-dars) bo'lsin va CI'dan o'tsin.
- 0.x kutubxonalarni qo'shishdan oldin ularning breaking-change siyosatini tekshiring: `^0.x` har minor'da sinishi mumkin.
- Release avtomatlashtirilgan bo'lsa (commit tarixi bo'yicha versiya), PR sarlavhasi uchun format tekshiruvini qo'shing va changelog'ni release PR'ida ko'rib chiqing.
- Breaking change'dan oldin deprecation MINOR'ini chiqaring va eskirgan endpoint'larga so'rovlar sonini o'lchang: olib tashlash faqat so'rovlar nolga tushgach.

## Xulosa

- SemVer: MAJOR - mos emas, MINOR - mos yangi imkoniyat, PATCH - mos tuzatish; 0.y.z da hech narsa kafolatlanmaydi; chiqarilgan versiya o'zgarmaydi. Build metadata precedence'ga kirmaydi, pre-release asosiy versiyadan past.
- npm range'lari oraliq: `^0.2.3` = `>=0.2.3 <0.3.0`, `~1.2.3` = `>=1.2.3 <1.3.0`. Pre-release default holda range'ga kirmaydi. Aniq versiyani lockfile belgilaydi (`npm ci`).
- Conventional Commits `feat`, `fix` va breaking change'ni SemVer bilan bog'laydi; boshqa turlarning darajasi asbob sozlamasi. Commit tarixidan keyingi versiyani hisoblash mumkin va u 0.x da jamoa qarori talab qiladi.
- Release - annotated tag; `git describe --tags` har commit'ga o'qiladigan versiya satrini beradi. `npm version` bumpni, commit va tag'ni birga bajaradi.
- Changelog odamlar uchun: avtomatik generatsiya qoralama beradi, tahrir va mijozga yo'naltirilgan til odam ishi.
