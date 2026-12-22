---
n: 3
slug: git-oqimi
title: "Git ish oqimi: trunk-based development, PR va merge strategiyalari"
summary: "Git tarixi commit'lar grafi, branch esa shu grafdagi ko'rsatkich. Uch oqim: GitFlow, GitHub flow va trunk-based development; nega uzoq yashaydigan branch integratsiyani kechiktiradi va konflikt hamda xavfni oshiradi (Accelerate topilmalari). PR'ning hajmi va review kutishi lead time'ga ta'siri. Merge commit, squash va rebase merge strategiyalari real git bilan va laboratoriyada solishtiriladi: tarix shakli, `git log --first-parent`, merge commit'ni `git revert -m 1` bilan qaytarish, squash'dan keyingi uzoq branch muammosi. Laboratoriyada integratsiya oralig'i va konflikt hajmi modeli."
duration: 55
sources:
  - id: trunk-based
    note: "Trunk-based development, qisqa yashaydigan feature branch'lar, release branch'lar"
  - id: git-book
    note: "Pro Git: 3-bob (branch'lar va merge), 5-bob (distributed workflows), 7-bob (rebase, reset va revert)"
  - id: gh-merge-methods
    note: "Merge commit (default), squash va rebase usullari, har birining kamchiliklari, linear history talabi"
  - id: accelerate
    note: "Trunk-based development belgilari va yetkazib berish samaradorligi bilan bog'liqligi"
quiz:
  - q: "Production'da PR #12 merge commit bilan qo'shilgan (`git merge --no-ff`) va u buzilish keltirdi. Jamoa `git revert HEAD` ishga tushirdi va git `is a merge but no -m option was given` xatosini berdi. Nega?"
    options:
      - "Revert squash yoki rebase commit'lari uchun ishlaydi, merge commit'ni qaytarib bo'lmaydi"
      - "Merge commit'ning ikki otasi bor: `-m` bilan asosiy chiziq otasini ko'rsatish kerak"
      - "Merge commit allaqachon push qilingan, push qilingan commit'ni `revert` qila olmaydi"
      - "`revert HEAD` ishlashi uchun avval merge qilingan feature branch'ni o'chirish kerak"
    answer: 1
    explain: "Oddiy commit'ning bitta otasi bor, qaytarish aniq. Merge commit'da ikkita ota (asosiy chiziq va qo'shilgan branch), shuning uchun `-m 1` bilan asosiy chiziq tanlanadi. Squash esa bitta otali oddiy commit, shuning uchun `git revert HEAD` darhol ishlaydi. Push qilingan commit'ni revert bilan qaytarish mumkin (yangi commit yaratadi, tarixni yozmaydi)."
  - q: "Jamoa PR'larni squash bilan qo'shadi. Dasturchi o'sha branch'da ishlashni davom ettirib yangi PR ochdi. PR'da avval squash qilingan commit'lar yana ko'rinyapti va konfliktlar chiqyapti. Sabab nima?"
    options:
      - "Bu GitHub'dagi xato: git squash qilingan commit'larni eslab qolib, o'tkazib yuborishi kerak"
      - "Rebase merge'da bu takrorlanmasdi, shuning uchun sabab PR'ning squash sozlamasining o'zida"
      - "`.gitignore` noto'g'ri sozlangan, shu sababli eski fayllar PR'da yana o'zgarish bo'lib ko'rinadi"
      - "Squash yangi commit yaratadi, eski commit'larni git qo'shilmagan deb biladi"
    answer: 3
    explain: "Squash asl commit'larni emas, ularning yig'indisini bitta yangi commit sifatida qo'shadi. Eski commit'lar main tarixida yo'q, shuning uchun git ularni yangi deb hisoblaydi (GitHub hujjatlarida shu kamchilik sanab o'tilgan). Rebase merge'da ham commit'lar yangi SHA bilan qayta yoziladi va bunday branch'da xuddi shu dublikat va konflikt chiqadi. To'g'ri odat: squash'dan keyin branch'ni o'chirib, yangi ishni main'dan boshlash."
  - q: "Trunk-based development'da to'liq bo'lmagan feature (tugashiga 2 hafta bor) har kuni main'ga qo'shilishi kerak. Qanday qilib main'ni buzmasdan?"
    options:
      - "Yangi kodni feature flag orqasida o'chiq holda main'ga qo'shib, har kuni deploy qilaverish bilan"
      - "Feature uchun 2 haftalik branch ochilib, tayyor bo'lganda main'ga bir martada qo'shiladi"
      - "Main'ga tayyor qismlar qo'shiladi, qolgan commit'lar tugaguncha lokalda push qilinmay turadi"
      - "Tugallanmagan o'zgarishlar commit qilinmasdan, feature bitguncha `git stash`da saqlanadi"
    answer: 0
    explain: "Deploy va release ajratiladi: kod main'da va production'da turadi, lekin flag o'chiq (83-darsda). Uzoq branch yoki lokal saqlash integratsiyani kechiktiradi, aynan trunk-based yo'qotmoqchi bo'lgan holat: konflikt va yirik partiya xavfi."
  - q: "Laboratoriyadagi jadvalda integratsiya har 20 kunda bo'lganda merge boshiga 8.67 ta konfliktli fayl, har kuni bo'lganda 0.33 ta chiqdi. Bu nimani ko'rsatadi va modelning qaysi cheklovi bor?"
    options:
      - "Tez-tez integratsiya jami merge sonini oshirib, konfliktni ko'paytiradi; model merge sonini sanamaydi"
      - "Konflikt soni fayllar tasodifiga bog'liq, oraliqqa emas; model juda kam merge'ni o'lchaydi"
      - "Oraliq uzaysa, har merge'dagi konflikt o'sadi; model konfliktni butun fayl darajasida sanaydi"
      - "Konfliktni issiq fayllar (lockfile, routes) beradi, oraliq ahamiyatsiz; model ularni hisoblamaydi"
    answer: 2
    explain: "Divergensiya vaqt bilan o'sadi: maks. orqada qolish ham 6 commit'dan 81 commit'gacha ko'tarildi. Ko'p integratsiya konfliktni ko'paytiradi degan fikr o'lchovni teskari o'qiydi (merge soni emas, har merge'dagi konflikt hajmi muhim). Issiq fayllar konfliktni oshiradi, lekin oraliq o'sishi bilan boshqa fayllar ham qo'shiladi. Modelning cheklovi: u konfliktni butun fayl darajasida sanaydi, real git satr darajasida aniqlaydi, shuning uchun real konflikt kamroq bo'ladi, lekin tendensiya saqlanadi."
  - q: "Jamoa \"rebase and merge\"ni yoqdi: tarix chiziqli, merge commit yo'q. Dasturchi Ali o'z branch'ini PR branch'ining oxirgi commit'idan boshlagan edi. PR merge bo'lgach Ali o'z branch'ini main'ga rebase qilmoqchi bo'lganda nima kutiladi?"
    options:
      - "Hech narsa: rebase and merge commit'larning asl SHA'sini saqlagani uchun dublikat bo'lmaydi"
      - "Commit'lar yangi SHA oladi: Ali'ning eski nusxalari dublikat va konflikt berishi mumkin"
      - "GitHub Ali'ning branch'ini yangi main ustiga avtomatik rebase qilib, eski commit'larni tashlaydi"
      - "Ali'ning branch'i yaroqsiz bo'ladi: git uni main'ga umuman rebase qilishga ruxsat bermaydi"
    answer: 1
    explain: "Rebase commit'larni boshqa ota ustiga ko'chiradi va ular yangi SHA oladi. Eski SHA'lar main'ning ajdodi emas, shuning uchun ularga tayangan branch'lar squash'dagi kabi dublikat va konflikt oladi. Ali o'z branch'ini yangi main'ga rebase qilib, eski commit'larni tashlashi kerak. GitHub boshqa odamning branch'ini o'zgartirmaydi. Shu sababli rebase'ni boshqalar tayangan branch'larda ehtiyotkorlik bilan ishlating."
  - q: "Jamoa GitFlow'dan foydalanadi: `develop`, `release/*`, ikki haftalik release sikli. 1-darsdagi modelga qarab, bu usul DORA metrikalariga qanday ta'sir qiladi?"
    options:
      - "Katta partiya: lead time uzayadi, change fail rate va tiklash vaqti ham oshib ketadi"
      - "Ta'sir yo'q: DORA deploy'larni o'lchaydi, branch oqimining tanlovi esa ularga kirmaydi"
      - "Lead time qisqaradi, chunki release branch barqarorlashib, deploy'ni tezroq qiladi"
      - "Deployment frequency tushadi, lead time va change fail rate esa o'zgarmay qolaveradi"
    answer: 0
    explain: "Release sikli partiya hajmini belgilaydi, branch nomi emas. Ikki haftalik partiyada o'zgarishlar ko'p (1-darsdagi 40 o'zgarish va 70% atrofidagi xato ehtimoli), lead time medianasi bir haftaga yaqin bo'ladi va xato topilganda nomzodlar ko'p. GitFlow muallifi ham uzluksiz yetkaziladigan veb-ilovalar uchun sodda oqim mosligini keyinroq eslatgan."
  - q: "Main'da merge commit strategiyasi bor. `git log --first-parent --oneline` nimani ko'rsatadi?"
    options:
      - "Repository tarixidagi eng birinchi commit'dan boshlab birinchi ota zanjirini"
      - "Barcha branch'larning commit'larini merge commit'larsiz, bitta vaqt tartibidagi ro'yxatda"
      - "Merge paytida konflikt chiqib, qo'lda hal qilingan merge commit'larning ro'yxatini"
      - "Main chizig'ini: PR merge commit'lari va to'g'ridan-to'g'ri qo'shilgan commit'larni"
    answer: 3
    explain: "`--first-parent` har merge'da faqat birinchi otaga (asosiy chiziqqa) ergashadi, shuning uchun main tarixi PR darajasidagi qisqa ro'yxat bo'ladi. Real chiqishda 5 commit o'rniga 3 qator ko'rindi. Bu merge commit'ning afzalligi: PR chegarasi saqlanadi va uni butunlay qaytarish mumkin."
task:
  title: "Tarix shaklini hisoblash"
  prompt: |
    `historyShape(r, ref)` funksiyasini yozing: `ref`dan (default `HEAD`) erishiladigan tarix haqida to'rt qiymat qaytaring.

    - `commits` - erishiladigan commit'lar soni (har biri bir marta, merge'dan keyin ham dublikatsiz).
    - `merges` - ikki va undan ko'p otasi bor commit'lar soni.
    - `linear` - merge yo'q bo'lsa `true`.
    - `firstParent` - faqat birinchi otalar bo'ylab yurganda commit'lar soni (`git log --first-parent`).

    Commit'ni `r.get(id)` bilan oling (`parents` massivli), `ref`ni `r.resolve(ref)` bilan id'ga aylantiring. Starter faqat birinchi ota bo'ylab yuradi, shuning uchun merge'dan keyin commit'larni kam sanaydi. Testlar merge commit, squash va rebase bilan qurilgan repo'larda tekshiradi.
  lang: ts
  starter: |
    // ref'dan erishiladigan tarixning shaklini hisoblang:
    //   commits - barcha erishiladigan commit'lar (har biri bir marta)
    //   merges  - ikki va undan ko'p otasi bor commit'lar soni
    //   linear  - tarix chiziqli (merge yo'q)
    //   firstParent - `git log --first-parent` ko'rsatadigan commit'lar soni
    function historyShape(r: any, ref = "HEAD") {
      let commits = 0, merges = 0, firstParent = 0;
      // TODO: faqat birinchi otani kuzatadi; barcha otalar bo'ylab yuring
      let id: string | undefined = r.resolve(ref);
      while (id) {
        const c = r.get(id);
        commits++; firstParent++;
        if (c.parents.length > 1) merges++;
        id = c.parents[0];
      }
      return { commits, merges, linear: merges === 0, firstParent };
    }

    const r = new ops.git.Repo();
    r.commit("init", { files: { a: "1" } });
    r.checkout("f", { create: true }); r.commit("f1", { files: { b: "1" } }); r.commit("f2", { files: { c: "1" } });
    r.checkout("main"); r.commit("m1", { files: { d: "1" } });
    r.merge("f");
    console.log(JSON.stringify(historyShape(r)));
  solution: |
    // ref'dan erishiladigan tarixning shaklini hisoblang:
    //   commits - barcha erishiladigan commit'lar (har biri bir marta)
    //   merges  - ikki va undan ko'p otasi bor commit'lar soni
    //   linear  - tarix chiziqli (merge yo'q)
    //   firstParent - `git log --first-parent` ko'rsatadigan commit'lar soni
    function historyShape(r: any, ref = "HEAD") {
      const seen = new Set<string>();
      const stack: string[] = [r.resolve(ref)];
      let merges = 0;
      while (stack.length) {
        const id = stack.pop()!;
        if (seen.has(id)) continue;
        seen.add(id);
        const c = r.get(id);
        if (c.parents.length > 1) merges++;
        stack.push(...c.parents);
      }
      let firstParent = 0;
      for (let id: string | undefined = r.resolve(ref); id; id = r.get(id).parents[0]) firstParent++;
      return { commits: seen.size, merges, linear: merges === 0, firstParent };
    }

    const r = new ops.git.Repo();
    r.commit("init", { files: { a: "1" } });
    r.checkout("f", { create: true }); r.commit("f1", { files: { b: "1" } }); r.commit("f2", { files: { c: "1" } });
    r.checkout("main"); r.commit("m1", { files: { d: "1" } });
    r.merge("f");
    console.log(JSON.stringify(historyShape(r)));
  solutionNotes: |
    - Tarix daraxt emas, graf: merge commit'dan keyin ikkita yo'l bir ajdodga qaytadi. Shuning uchun `seen` to'plami kerak, aks holda umumiy ajdodlar ikki marta sanaladi.
    - Birinchi ota bo'ylab yurish alohida sikl: u `--first-parent` ning aniq ta'rifi. Merge strategiyasini shu raqam bilan tanib olish mumkin: merge commit'da `firstParent < commits`, squash va rebase'da ikkalasi teng.
    - `merges > 0` bo'lsa tarix chiziqli emas: `git bisect` va `git revert` shunga moslashtirilishi kerak (`-m 1`, `--first-parent`).
    - Stack bilan chuqurlik bo'yicha yurish rekursiyadan xavfsiz: katta repo'da rekursiya chuqurligi chegarasiga urilmaydi.
  checklist:
    - "Barcha otalar bo'ylab yuriladi va commit'lar `Set` bilan dublikatsiz sanaladi"
    - "Merge commit otalar soni bo'yicha aniqlanadi"
    - "`firstParent` faqat `parents[0]` chizig'i bo'yicha hisoblanadi"
    - "`ref` sifatida branch nomi ham ishlaydi"
---

## Muammo

`ingest-api` jamoasida uch dasturchi bor. Ali "batch qabul qilish" feature'ini `feature/batch` branch'ida uch hafta yozdi. Shu vaqt ichida main'ga yigirmadan ortiq commit tushdi: Vali `package-lock.json` ni yangiladi, Sami `config.yaml` da replika sonini o'zgartirdi. Ali PR ochdi: 4000 qator o'zgarish, review'ga ikki kun navbat bo'ldi, merge paytida to'rtta fayl konflikt berdi, ikkitasini hal qilishda Ali Vali'ning o'zgarishini tasodifan o'chirib yubordi. Release juma kuni chiqdi va dashboard xaritasi bo'sh qoldi. Qaysi o'zgarish aybdor ekanini topish uchun 60 ta commit'ni birma-bir qaytarishga to'g'ri keldi. PR "merge commit" bilan qo'shilgan edi: `git revert HEAD` xato berdi, kimdir qo'lda commit'larni qaytara boshladi.

Bu holatda Git'ning o'zi aybdor emas: u istalgan oqimni qo'llab-quvvatlaydi. Muammo oqimni tanlashda: o'zgarish qancha vaqt jamoadan ajralib yashaydi va u qanday shaklda tarixga qo'shiladi. Bu 1-darsdagi partiya hajmi masalasining aynan o'zi, faqat git darajasida. Dars branch'larning git ichida nima ekanini, uch asosiy oqimni, PR'ning narxini va uchta merge strategiyasi tarixni qanday o'zgartirishini real git va laboratoriya modeli bilan ko'rsatadi.

## Asosiy g'oya

### Branch nima

Git tarixi yo'naltirilgan graf: har commit o'zidan oldingi commit(lar)ga (ota) havola qiladi. Oddiy commit'ning bitta otasi bor, merge commit'ning ikkita (yoki ko'proq). Branch - shu grafdagi commit'ga ko'rsatkich: yangi commit qo'shilsa ko'rsatkich oldinga siljiydi. Tag ham ko'rsatkich, lekin siljimaydi. Branch ochish juda arzon (41 baytlik fayl yozish), shuning uchun "branch qimmat" degan ehtiyot sababi texnik emas, tashkiliy: har branch o'zgarishning main'dan ajralgan nusxasi, va ajralish vaqti o'sgan sari birlashtirish qimmatlashadi (Pro Git, 3-bob).

### Uch oqim

**GitFlow** (Vincent Driessen, 2010): uzoq yashaydigan `main` va `develop` branch'lari, feature, release va hotfix branch'lari. Release `release/*` branch'ida barqarorlashtirilib, `main` va `develop`ga qaytariladi. U ikki haftalik yoki oylik release'li, bir vaqtda bir necha versiya qo'llab-quvvatlanadigan mahsulotlar (o'rnatiladigan dastur, kutubxona) uchun yaratilgan. Muallifning o'zi keyinroq veb-ilovalar kabi uzluksiz yetkaziladigan dasturlar uchun soddaroq oqim mosligini yozgan.

**GitHub flow**: bitta uzoq yashaydigan branch (`main`), u doim deploy qilinadigan holatda. Har o'zgarish `main`dan qisqa branch'da boshlanadi, PR orqali review va CI'dan o'tadi, `main`ga qo'shiladi va deploy bo'ladi.

**Trunk-based development**: hamma `main`ga (trunk) juda tez-tez, kamida kuniga bir marta integratsiya qiladi. Feature branch bo'lsa, u qisqa yashaydi (bir-ikki kun) va bitta odamniki. Yarim tayyor feature flag orqasida main'ga tushadi. Release trunk'dan olinadi; kerak bo'lsa release branch trunk'dan kesiladi va tuzatishlar avval trunk'ga yoziladi, keyin cherry-pick qilinadi (trunkbaseddevelopment.com).

GitHub flow va trunk-based orasidagi farq asosan tezlikda: trunk-based "qisqa" ni kunlar bilan o'lchaydi va branch'siz (to'g'ridan-to'g'ri trunk'ga) ishlashga ham ruxsat beradi. Accelerate tadqiqotida yetkazib berish samaradorligi yuqori jamoalar trunk-based belgilariga ega: faol branch'lar kam, branch'lar kunlardan ortiq yashamaydi, kod muzlatish va "integratsiya fazasi" yo'q.

```mermaid
flowchart LR
  A["main"] --> B["qisqa branch (1-2 kun)"]
  B --> C["PR: CI + review"]
  C --> D["main'ga merge"]
  D --> E["deploy"]
  D -. "flag o'chiq: yarim tayyor kod" .-> F["production, foydalanuvchiga ko'rinmaydi"]
```

### PR va review

Pull request o'zgarishni main'ga qo'shishdan oldingi tekshiruv nuqtasi: CI avtomatik tekshiradi (31-36-darslar), odam review qiladi. PR'ning o'zi ham navbat: tayyor ish review'ni kutadi, bu esa lead time'ning bir bo'lagi. Review sifati va tezligi hajmga bog'liq: 4000 qatorli PR'ni diqqat bilan o'qib bo'lmaydi, shuning uchun u formal tasdiqlanadi. Qoida: PR kichik (bitta niyat, yuzlab qator), review kun ichida, bog'liq bo'lmagan refaktoring alohida PR'da. Himoyalangan branch va majburiy tekshiruvlar (36-dars) PR'ni qoidaga aylantiradi.

## Chuqurroq: merge strategiyalari

PR main'ga qo'shilganda GitHub (va boshqa platformalar) uchta usul beradi. Default - merge commit (GitHub hujjati). Qolgan ikkitasi repo sozlamalarida yoqiladi va birini majburiy qilish mumkin.

| Usul | Main'da nima paydo bo'ladi | Tarix | Qaytarish (revert) |
|---|---|---|---|
| Merge commit (`--no-ff`) | PR commit'lari + ikki otali merge commit | Graf, PR chegarasi ko'rinadi | `git revert -m 1 <merge>`: bitta amal |
| Squash and merge | PR'ning yig'indisi bilan bitta oddiy commit | Chiziqli, PR bitta commit | `git revert <commit>`: bitta amal |
| Rebase and merge | Har PR commit'i alohida, yangi SHA bilan | Chiziqli, PR chegarasi yo'q | Har commit alohida yoki oraliq bilan |

**Merge commit** barcha commit'larni va asl SHA'larni saqlaydi, PR chegarasi merge commit sifatida ko'rinadi: `git log --first-parent` main'da PR'lar ro'yxatini beradi. Kamchiligi: graf murakkablashadi, `git bisect` va o'qish qiyinroq, "wip" commit'lar main tarixiga tushadi. Merge'ni qaytarish uchun qaysi ota asosiy chiziq ekanini aytish shart (`-m 1`).

**Squash** PR'dagi hamma commit'ni bitta qiladi: main tarixi tartibli, har commit bitta ma'noli o'zgarish. GitHub hujjati kamchiliklarini sanaydi: asl commit'lar vaqti va mualliflari yo'qoladi; SHA'ga tayangan buyruqlardan foydalanish qiyinroq (masalan `git rerere` unchalik samarali bo'lmaydi); squash'dan keyin shu branch'da ishni davom ettirib yangi PR ochsangiz, avval squash qilingan commit'lar yana ro'yxatda chiqadi va konfliktlarni qayta hal qilishga to'g'ri keladi. Sabab: squash commit'ning otasi asl branch commit'lari emas, git ularni hali qo'shilmagan deb biladi.

**Rebase** commit'larni main'ning oxiriga ko'chiradi, ular yangi SHA oladi va tarix to'liq chiziqli bo'ladi. GitHub hujjati kamchiliklarini aytadi: PR branch'ini lokalda rebase qilib, konfliktlarni hal qilib, force push qilish kerak bo'lishi mumkin va force push boshqalar tayangan ishni o'chirib yuborishi mumkin; GitHub commit'larni o'zi qayta yaratadi, committer ma'lumoti yangilanadi va muallifning maxfiy kaliti unda yo'qligi uchun imzo qo'ya olmaydi: commit'lar imzo tekshiruvisiz (verified bo'lmasdan) qo'shiladi. Aylanma yo'l: lokalda rebase qilib, natijani push qilish. Branch ustida boshqa odam ishlayotgan bo'lsa, rebase xavfli.

Linear history'ni majburlash mumkin (protected branch sozlamasi): shunda merge commit rad etiladi va squash yoki rebase qoladi.

Tanlovga umumiy qoidalar: trunk-based va kichik PR'larda squash qulay (bitta PR = bitta commit = bitta revert), uzoq yashaydigan branch'lar va bir nechta odam ishlaydigan feature'da merge commit afzal (SHA'lar saqlanadi). Muhimi, jamoa bitta usulni tanlaydi va tarixni shunga moslab o'qiydi.

### Konflikt qayerdan keladi

Konflikt ikki branch bir fayl bir joyini boshqacha o'zgartirganda chiqadi. Ehtimol ikki narsaga bog'liq: tahrirlar qanchalik ko'p (ajralgan vaqt va jamoa hajmi) va ular qanchalik bir joyga tushadi (lockfile, route jadvali, umumiy config kabi "issiq fayllar"). Kichik, tez-tez integratsiya birinchi omilni kamaytiradi: har merge'da kam o'zgarish va kam konflikt, hal qilish esa hali yangi esda turgan paytda.

## Misol: laboratoriya va real git

### Real git: uch strategiya

Bir xil boshlang'ich holat: `main`da bitta commit, undan ochilgan `feature/batch`da uchta commit, shundan keyin `main`ga yana bir commit (`docs: readme`) tushgan. Sanalar va muallif belgilangan (shuning uchun SHA'lar takrorlanadi). Git 2.43.

```bash
export GIT_AUTHOR_NAME=Dev GIT_AUTHOR_EMAIL=dev@example.com GIT_COMMITTER_NAME=Dev GIT_COMMITTER_EMAIL=dev@example.com
t=1700000000
g() { t=$((t+3600)); GIT_AUTHOR_DATE="$t +0000" GIT_COMMITTER_DATE="$t +0000" git "$@"; }
setup() {
  rm -rf /tmp/l3/$1 && mkdir -p /tmp/l3/$1 && cd /tmp/l3/$1 && git init -q -b main
  echo v1 > app.js; echo ingest-api > README.md; git add .; g commit -q -m "init: ingest-api"
  git switch -q -c feature/batch
  echo a > batch.js; git add .; g commit -q -m "feat: batch endpoint (wip)"
  echo b > batch.js; g commit -q -am "fix: batch limit"
  echo t > batch.test.js; git add .; g commit -q -m "test: batch"
  git switch -q main
  echo v2 > README.md; g commit -q -am "docs: readme"
}

setup merge
g merge -q --no-ff feature/batch -m "Merge pull request #12 from feature/batch"
echo "== merge commit"; git log --graph --oneline
echo "-- first-parent:"; git log --first-parent --oneline

setup squash
g merge -q --squash feature/batch >/dev/null 2>&1; g commit -q -m "feat: batch endpoint (#12)"
echo "== squash"; git log --graph --oneline

setup rebase
git switch -q feature/batch; g rebase -q main; git switch -q main; g merge -q --ff-only feature/batch
echo "== rebase"; git log --graph --oneline
```

```text
== merge commit
*   7074600 Merge pull request #12 from feature/batch
|\  
| * 578d361 test: batch
| * 32b8d16 fix: batch limit
| * 943714e feat: batch endpoint (wip)
* | cd9283c docs: readme
|/  
* fc882b4 init: ingest-api
-- first-parent:
7074600 Merge pull request #12 from feature/batch
cd9283c docs: readme
fc882b4 init: ingest-api
== squash
* 8f2cbc0 feat: batch endpoint (#12)
* a5b6b07 docs: readme
* 060e433 init: ingest-api
== rebase
* e644c91 test: batch
* cb946e2 fix: batch limit
* 9785549 feat: batch endpoint (wip)
* b4f721d docs: readme
* dae2533 init: ingest-api
```

Merge commit variantida graf ikkiga bo'linib birlashadi va `--first-parent` beshta commit o'rniga uchta qator (merge, `docs`, `init`) ko'rsatadi: PR bitta qator. Squash'da `feature/batch` ning uchta commit'i bitta `feat: batch endpoint (#12)` bo'ldi, tarix chiziqli. Rebase'da uchala commit saqlandi, lekin `docs: readme` ustiga ko'chdi va SHA'lari o'zgardi (`578d361` o'rniga `e644c91`).

### Real git: revert va konflikt

Merge commit'ni qaytarish: `-m 1`siz git rad etadi. Squash commit oddiy commit, shuning uchun darhol qaytadi.

```bash
cd /tmp/l3/merge
git revert --no-edit HEAD
git revert --no-edit -m 1 HEAD >/dev/null; git log -1 --format=%s
cd /tmp/l3/squash
git revert --no-edit HEAD >/dev/null; git log -1 --format=%s
```

```text
error: commit 70746006a0c157cad727f5b3adf329451ba6d49e is a merge but no -m option was given.
fatal: revert failed
Revert "Merge pull request #12 from feature/batch"
Revert "feat: batch endpoint (#12)"
```

Endi real konflikt: ikki dasturchi `config.yaml` da bitta qatorni boshqacha o'zgartirdi. Git faylga ikki variantni belgilar bilan yozadi. Konflikt satr darajasida aniqlanadi: o'zgarmagan `log_level: info` qatori ta'sirlanmadi.

```bash
rm -rf /tmp/l3/conflict && mkdir -p /tmp/l3/conflict && cd /tmp/l3/conflict && git init -q -b main
printf 'replicas: 2\nlog_level: info\n' > config.yaml; git add .; git commit -q -m "init"
git switch -q -c ali; sed -i 's/replicas: 2/replicas: 4/' config.yaml; git commit -q -am "ali: scale to 4"
git switch -q main; git switch -q -c vali; sed -i 's/replicas: 2/replicas: 6/' config.yaml; git commit -q -am "vali: scale to 6"
git merge ali; cat config.yaml
```

```text
Auto-merging config.yaml
CONFLICT (content): Merge conflict in config.yaml
Automatic merge failed; fix conflicts and then commit the result.
<<<<<<< HEAD
replicas: 6
=======
replicas: 4
>>>>>>> ali
log_level: info
```

### Laboratoriyada: bir xil feature, uch strategiya

`ops.git.Repo` modeli xuddi shu stsenariyni takrorlaydi. `log({ graph: true, all: true })` natijani `git log --graph --oneline --all` formatida chop etadi.

```ops run
// Bir xil feature, uch xil integratsiya usuli
function setup() {
  const r = new ops.git.Repo();
  r.commit("init: ingest-api", { files: { "src/app.js": "v1", "README.md": "ingest-api" } });
  r.branch("feature/batch"); r.checkout("feature/batch");
  r.commit("feat: batch endpoint (wip)", { files: { "src/batch.js": "a" } });
  r.commit("fix: batch limit", { files: { "src/batch.js": "b" } });
  r.commit("test: batch", { files: { "test/batch.test.js": "t" } });
  r.checkout("main");
  r.commit("docs: readme", { files: { "README.md": "ingest-api v2" } });
  return r;
}
for (const [nom, how] of [["merge commit", (r) => r.merge("feature/batch")], ["squash", (r) => r.squash("feature/batch", "feat: batch endpoint (#12)")], ["rebase", (r) => { r.checkout("feature/batch"); r.rebase("main"); r.checkout("main"); r.merge("feature/batch"); }]] as const) {
  const r = setup(); how(r);
  console.log("== " + nom);
  r.log({ graph: true, all: true });
}
```

```text
== merge commit
*   057218d (HEAD -> main) Merge branch 'feature/batch'
|\
* | 731a912 docs: readme
| * 258d694 (feature/batch) test: batch
| * e312c0e fix: batch limit
| * 8d0e153 feat: batch endpoint (wip)
|/
* dfe2b6e init: ingest-api
== squash
* 91329a8 (HEAD -> main) feat: batch endpoint (#12)
* 731a912 docs: readme
| * 258d694 (feature/batch) test: batch
| * e312c0e fix: batch limit
| * 8d0e153 feat: batch endpoint (wip)
|/
* dfe2b6e init: ingest-api
== rebase
* 0708a79 (HEAD -> main, feature/batch) test: batch
* b2ca32f fix: batch limit
* 8e7864a feat: batch endpoint (wip)
* 731a912 docs: readme
* dfe2b6e init: ingest-api
```

Real git bilan bir xil shakl: merge'da graf, squash'da yagona commit (va `feature/batch` branch'i hali eski commit'larni ko'rsatib turibdi, ya'ni main'ga ota sifatida bog'lanmagan: squash'dan keyin shu branch'ni davom ettirsangiz nima bo'lishi shundan), rebase'da chiziqli tarix. Modelda commit id'lar real SHA emas.

### Laboratoriyada: integratsiya oralig'i va konflikt

Uch dasturchi 20 ish kuni ishlaydi, har kuni har kim ikki faylni o'zgartiradi (40 ta fayl, 4 tasi "issiq" va tahrirlarning yarmi shularga tushadi). Faqat integratsiya oralig'i farq qiladi: har kuni, har 2, 5, 10 yoki 20 kunda. Har dasturchi o'z branch'ini main'ga qo'shadi va main'ni o'z branch'iga oladi. Natija 5 ta tasodifiy davr bo'yicha o'rtacha.

```ops run
// 3 dasturchi 20 ish kuni ishlaydi, har kuni har kim 2 ta faylni o'zgartiradi. Faqat integratsiya oralig'i farq qiladi.
// MODEL farazlari: 40 ta fayl, 4 tasi "issiq" (lockfile, routes, config, server: tahrirlarning yarmi shularga tushadi);
// konflikt butun fayl darajasida aniqlanadi (real git satr darajasida, shuning uchun real konflikt kamroq).
const HOT = ["package-lock.json", "src/routes.js", "config.yaml", "src/server.js"];
const FILES = [...HOT, ...Array.from({ length: 36 }, (_, i) => `src/mod${i}.js`)];
function simulate(seed: number, every: number) {
  const rnd = ops.prng(seed);
  const r = new ops.git.Repo();
  r.commit("init", { files: Object.fromEntries(FILES.map((f) => [f, "0"])) });
  const devs = ["ali", "vali", "sami"];
  for (const d of devs) r.branch("dev-" + d);
  const pick = () => (rnd() < 0.5 ? HOT[Math.floor(rnd() * HOT.length)] : FILES[4 + Math.floor(rnd() * 36)]);
  let merges = 0, conflicts = 0, files = 0, maxBehind = 0;
  for (let day = 1; day <= 20; day++) {
    for (const d of devs) {
      r.checkout("dev-" + d);
      for (let k = 0; k < 2; k++) { const f = pick(); r.commit(`${d}: kun ${day} ${f}`, { files: { [f]: `${d}-${day}-${k}` } }); }
    }
    if (day % every) continue;
    for (const d of devs) {
      r.checkout("main");
      maxBehind = Math.max(maxBehind, r.ahead("dev-" + d, "main").behind);
      const m = r.merge("dev-" + d);
      merges++;
      if (m.type === "conflict") { conflicts++; files += m.conflicts.length; r.merge("dev-" + d, { resolve: (_p, ours) => ours }); }
      r.checkout("dev-" + d);
      r.merge("main", { resolve: (_p, ours) => ours });
    }
  }
  return { merges, conflicts, files, maxBehind };
}
const rows = [1, 2, 5, 10, 20].map((every) => {
  const runs = [...Array(5).keys()].map((s) => simulate(s + 1, every));
  const sum = (k: "merges" | "conflicts" | "files" | "maxBehind") => runs.reduce((a, x) => a + x[k], 0);
  return {
    "integratsiya (har N kunda)": every,
    "merge soni": sum("merges") / runs.length,
    "konfliktli fayl/merge": +(sum("files") / sum("merges")).toFixed(2),
    "maks. orqada (commit)": +(sum("maxBehind") / runs.length).toFixed(1),
  };
});
ops.table(rows);
```

```text
 integratsiya (har N kunda) | merge soni | konfliktli fayl/merge | maks. orqada (commit)
----------------------------+------------+-----------------------+-----------------------
 1                          | 60         | 0.33                  | 6
 2                          | 30         | 0.88                  | 10
 5                          | 12         | 2.58                  | 22
 10                         | 6          | 5                     | 42
 20                         | 3          | 8.67                  | 81
```

Integratsiya oralig'i 1 kundan 20 kunga o'sganda merge boshiga konfliktli fayllar soni 0.33 dan 8.67 gacha, branch main'dan orqada qolgan commit'lar soni 6 dan 81 gacha ko'tarildi. Jami merge soni kamaydi (60 dan 3 gacha), lekin har biri og'irlashdi. **Cheklov**: model konfliktni butun fayl darajasida aniqlaydi, real git esa satr darajasida; bir faylning turli joylarini o'zgartirish real gitda konflikt bermaydi. Shuning uchun real konfliktlar bu jadvaldagidan kam. Tendensiya (ajralish uzaygan sari hajm o'sadi) saqlanadi. Yana bir muhim narsa jadvalda ko'rinmaydi: uzoq branch'da konfliktni hal qilgan odam boshqa odamning o'zgarishini esdan chiqarib o'chirib yuborish xavfi bilan ishlaydi (Muammo bo'limidagi hodisa).

### Mashq: tarix shaklini hisoblash

Merge strategiyasini tarix shaklidan tanib olish mumkin: merge commit'da `--first-parent` ro'yxati barcha commit'lardan qisqa, squash va rebase'da ular teng. Shuni hisoblaydigan funksiyani yozing. Starter faqat birinchi ota bo'ylab yuradi, shuning uchun merge'dan keyingi commit'larni kam sanaydi.

```ops run
// ref'dan erishiladigan tarixning shaklini hisoblang:
//   commits - barcha erishiladigan commit'lar (har biri bir marta)
//   merges  - ikki va undan ko'p otasi bor commit'lar soni
//   linear  - tarix chiziqli (merge yo'q)
//   firstParent - `git log --first-parent` ko'rsatadigan commit'lar soni
function historyShape(r: any, ref = "HEAD") {
  let commits = 0, merges = 0, firstParent = 0;
  // TODO: faqat birinchi otani kuzatadi; barcha otalar bo'ylab yuring
  let id: string | undefined = r.resolve(ref);
  while (id) {
    const c = r.get(id);
    commits++; firstParent++;
    if (c.parents.length > 1) merges++;
    id = c.parents[0];
  }
  return { commits, merges, linear: merges === 0, firstParent };
}

const r = new ops.git.Repo();
r.commit("init", { files: { a: "1" } });
r.checkout("f", { create: true }); r.commit("f1", { files: { b: "1" } }); r.commit("f2", { files: { c: "1" } });
r.checkout("main"); r.commit("m1", { files: { d: "1" } });
r.merge("f");
console.log(JSON.stringify(historyShape(r)));
```

```ops test
function build(how: "merge" | "squash" | "rebase") {
  const r = new ops.git.Repo();
  r.commit("init", { files: { a: "1" } });
  r.checkout("feature", { create: true });
  r.commit("f1", { files: { b: "1" } }); r.commit("f2", { files: { b: "2" } }); r.commit("f3", { files: { c: "1" } });
  r.checkout("main"); r.commit("m1", { files: { d: "1" } });
  if (how === "merge") r.merge("feature");
  else if (how === "squash") r.squash("feature", "feat: feature");
  else { r.checkout("feature"); r.rebase("main"); r.checkout("main"); r.merge("feature"); }
  return r;
}
check("merge commit: 6 commit, 1 merge, chiziqli emas", () => {
  const h = historyShape(build("merge"));
  return h.commits === 6 && h.merges === 1 && !h.linear;
});
check("merge commit: first-parent faqat 3 ta (merge, m1, init)", () => historyShape(build("merge")).firstParent === 3);
check("squash: 3 commit, chiziqli", () => {
  const h = historyShape(build("squash"));
  return h.commits === 3 && h.merges === 0 && h.linear && h.firstParent === 3;
});
check("rebase: 5 commit, chiziqli, first-parent hammasini ko'rsatadi", () => {
  const h = historyShape(build("rebase"));
  return h.commits === 5 && h.linear && h.firstParent === 5;
});
check("ikki feature merge qilinsa 2 merge", () => {
  const r = new ops.git.Repo();
  r.commit("init", { files: { a: "1" } });
  for (const n of ["x", "y"]) { r.checkout("main"); r.checkout(n, { create: true }); r.commit(n, { files: { [n]: "1" } }); }
  r.checkout("main"); r.commit("m", { files: { m: "1" } });
  r.merge("x"); r.merge("y");
  const h = historyShape(r);
  return h.merges === 2 && h.commits === 6;
});
check("ref sifatida branch nomi ishlaydi", () => historyShape(build("merge"), "feature").commits === 4);
```

## Qachon qo'llamaslik kerak

- **Trunk-based hamma joyga mos emas.** Bir vaqtda bir necha versiyani qo'llab-quvvatlaydigan mahsulotda (o'rnatiladigan dastur, kutubxona) release branch'lar kerak. Trunk-based ularni bekor qilmaydi: release branch trunk'dan kesiladi, tuzatishlar trunk'dan cherry-pick qilinadi.
- **Feature flag'siz kunlik integratsiya xavfli.** Yarim tayyor kod main'da bo'lsa, uni o'chirib qo'yish yo'li bo'lishi kerak (83-dars). Aks holda jamoa "main'ga faqat tayyor kod" qoidasiga qaytib, branch'larni yana uzaytiradi.
- **Squash hamma narsani yechmaydi.** Bitta PR'da bir necha mustaqil o'zgarish bo'lsa, squash ularni bog'laydi va bittasini qaytarib bo'lmaydi. Yechim: PR'ni bo'lish, tarixni o'zgartirish emas.
- **Rebase boshqalar tayangan branch'da.** Ko'pchilik ishlaydigan umumiy branch'ni rebase qilish va force push qilish ishni yo'qotishga olib keladi. Kerak bo'lsa `git push --force-with-lease` (u masofaviy branch kutilgan holatda ekanini tekshiradi), lekin umumiy branch'da baribir qilmang.
- **Qat'iy review qoidalari tezlikni o'ldirishi mumkin.** Har PR uchun ikki tasdiq va kunlik navbat lead time'ni oshiradi: review vaqtini o'lchang (1-dars), kerak bo'lsa juft ishlash (pairing) bilan almashtiring.
- **Metrikani jamoalarni solishtirish uchun ishlatmang** (1-darsdagi ogohlantirish): branch yoshi va PR hajmi tizimni yaxshilash uchun.

## Production'da

- Branch yoshini o'lchang: eng eski ochiq branch va PR necha kunlik. Bir necha kundan ortiq tursa, sabab odatda katta hajm yoki review navbati.
- PR hajmi: o'zgargan qatorlar va fayllar, merge'gacha vaqt, review kutish vaqti. Median va p90 bilan, jamoalar solishtirilmaydi.
- Bitta merge strategiyasini tanlang va repo sozlamalarida majburlang. Squash bilan bir qatorda PR sarlavhasi commit xabari bo'ladi: sarlavhani Conventional Commits formatida yozish release avtomatlashtirishga tayyorlaydi (4-dars).
- Tarixni shakliga qarab o'qing: `git log --first-parent --oneline` main'da nima chiqqanini, `git revert -m 1` merge'ni qaytarishni beradi. Squash tanlangan bo'lsa branch'ni merge'dan keyin o'chiring.
- Main himoyalangan: majburiy CI tekshiruvlari va review, force push taqiqlangan (36-dars). Main har doim deploy qilinadigan holatda bo'lishi uchun buzilgan commit'ni tuzatishdan oldin qaytarib qo'ying (revert tezroq).
- Uzoq vaqt ajralib yashayotgan branch'ni ochiq ko'rinishga keltiring: har kuni main'ni unga merge yoki rebase qiling, feature'ni flag orqasida kichik bo'laklarga bo'ling.

## Xulosa

- Git tarixi commit'lar grafi, branch esa unga ko'rsatkich. Branch ochish arzon, uni uzoq ushlab turish qimmat: main'dan ajralish qancha uzoq bo'lsa, birlashtirish shuncha og'ir.
- GitFlow release sikliga bog'liq katta partiyalar beradi, trunk-based va GitHub flow esa qisqa branch'lar va tez-tez integratsiya bilan partiyani kichik tutadi. Yarim tayyor kod feature flag orqasida main'ga tushadi.
- Merge commit tarix va asl SHA'larni saqlaydi, `-m 1` bilan qaytariladi; squash tartibli chiziqli tarix va oson revert beradi, lekin squash'dan keyin eski branch'da ishlash konflikt keltiradi; rebase chiziqli tarix beradi, lekin SHA'larni o'zgartiradi va umumiy branch'da xavfli.
- Modelda integratsiya oralig'i 1 dan 20 kungacha o'sganda merge boshiga konflikt hajmi 0.33 dan 8.67 fayl gacha oshdi. Model fayl darajasida, real git satr darajasida konflikt aniqlaydi, tendensiya bir xil.
- Tarix shaklini o'lchash mumkin: `commits`, `merges` va `--first-parent` uzunligi qaysi strategiya qo'llanganini ko'rsatadi.
