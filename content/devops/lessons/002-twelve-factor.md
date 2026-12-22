---
n: 2
slug: twelve-factor
title: "The Twelve-Factor App: Node.js servisni deploy'ga tayyorlash"
summary: "Twelve-Factor App metodologiyasi `ingest-api` misolida: codebase, dependencies, config, backing services, build/release/run, processes, port binding, concurrency, disposability, dev/prod parity, logs va admin processes. Nega config muhit o'zgaruvchilarida turadi va ishga tushganda tekshiriladi, nega xotiradagi session bir nechta nusxada buziladi, SIGTERM'ni qayta ishlamagan Node.js servis konteynerda `docker stop` paytida 10 soniya turib, 137 kod bilan o'ladi. Real Node.js va Docker chiqishlari, laboratoriyada config tekshiruvi, stateless va shared state, graceful stop modeli."
duration: 55
sources:
  - id: twelve-factor
    note: "Hamma 12 ta bo'lim: III Config, V Build/release/run, VI Processes, IX Disposability, X Dev/prod parity, XI Logs, XII Admin processes"
  - id: cd-book
    note: "Deployment pipeline va release'ni build'dan ajratish g'oyasi (bitta artifact, har muhitga bir xil)"
quiz:
  - q: "`ingest-api` kodida `const db = process.env.NODE_ENV === 'production' ? 'postgres://prod-db/app' : 'postgres://localhost/app'` yozilgan. Twelve-Factor III bo'yicha asosiy kamchilik nima?"
    options:
      - "Ternary operator o'qishga qiyin: muhit ko'paysa `switch` yoki obyekt-xarita bilan yozish kerak"
      - "`NODE_ENV` `production` yoki `development`dan boshqa qiymat qabul qilmaydi, staging ishlamaydi"
      - "Deploy'ga qarab o'zgaradigan qiymat (baza manzili) kodga yozib qo'yilgan"
      - "Postgres URL formati noto'g'ri: port ko'rsatilmagani uchun ulanish satrini o'qib bo'lmaydi"
    answer: 2
    explain: "Config deploy'dan deploy'ga o'zgaradigan hamma narsa (backing service manzillari, credential'lar, hostname). Uni kodga yozish config va kodni ajratish qoidasini buzadi: staging uchun yangi qiymat yangi build talab qiladi, prod manzili va (ko'pincha) parollar commit tarixiga tushadi. Litmus test: repository istalgan daqiqada ochiq qilinsa credential sizib chiqmasligi kerak."
  - q: "`ingest-api` 3 nusxada ishlaydi, session'lar har nusxaning xotirasidagi `Map`da. Foydalanuvchi vaqti-vaqti bilan \"tizimga kiring\" sahifasiga tushadi. Nima sodir bo'layapti va to'g'ri tuzatish qaysi?"
    options:
      - "So'rov boshqa nusxaga tushadi; session'ni umumiy backing service'ga (Redis) olish kerak"
      - "Session muddati juda qisqa bo'lib tugab qolyapti; `Map`dagi yozuvlarning TTL'ini oshirish kerak"
      - "Load balancer so'rovlarni noto'g'ri tarqatyapti; nusxalar sonini bittaga tushirish kerak"
      - "Node.js xotira to'lganda `Map`ni tozalab yuboradi; `--max-old-space-size` ni oshirish kerak"
    answer: 0
    explain: "Process'lar share-nothing: bir nusxada saqlangan holatni boshqasi ko'rmaydi, deploy yoki crash'da esa o'ladi. Sticky session ham xuddi shu muammoning yarim yechimi (twelve-factor uni noto'g'ri deb hisoblaydi). Bitta nusxaga tushirish masshtablashni yo'qotadi, xotira sozlamalari esa bunga aloqasi yo'q."
  - q: "Konteyner ichida Node.js `server.js` (SIGTERM handler yo'q) PID 1 sifatida ishlayapti. `docker stop` 10 soniya kutdi va exit kodi 137 bo'ldi. Nima uchun?"
    options:
      - "Docker `stop` handler bor-yo'qligidan qat'i nazar 10 soniya kutib, keyin SIGKILL yuboradi"
      - "Node.js runtime SIGTERM signalini qabul qila olmaydi, unga faqat SIGINT yuborish mumkin"
      - "137 konteyner xotirasi yetmaganini (OOM) bildiradi, shuning uchun `stop` bilan aloqasi yo'q"
      - "PID 1 da handler'siz SIGTERM e'tiborsiz qoladi va 10 soniyadan keyin SIGKILL (137) keladi"
    answer: 3
    explain: "Handler o'rnatgan servis darhol yopiladi va 0 bilan chiqadi (laboratoriya va real chiqishda ko'rindi). Handler'siz PID 1 signal'ni yutadi, grace period tugagach SIGKILL keladi. Docker handler bor bo'lsa kutmaydi. Exit kod 137 SIGKILL degani, OOM ham 137 beradi, lekin bu yerda sabab grace period (Linux kursining 93-darsi)."
  - q: "`ingest-api` loglarni `/var/log/ingest/app.log` fayliga o'zi yozadi va fayllarni aylantirish (rotation) uchun kod yozilgan. Twelve-Factor XI nimani tavsiya qiladi?"
    options:
      - "Log kutubxonasini almashtirib, fayl hajmi va rotation chegarasini ilovada aniqroq sozlash"
      - "Process loglarni `stdout`ga unbuffered yozadi; ularni yig'ish va saqlashni muhit hal qiladi"
      - "Loglarni to'g'ridan-to'g'ri ilova ichidan log indekslash tizimiga HTTP orqali yuborib turish"
      - "Loglarni faqat xato bo'lganda faylga yozib, rotation'ga bo'lgan ehtiyojni kamaytirish"
    answer: 1
    explain: "Ilova o'z chiqish oqimining marshrutiga yoki saqlanishiga aralashmaydi: bu muhit vazifasi. Faylga yozish konteynerda writable layer'ni to'ldiradi va nusxalar orasida loglarni yig'ishni qiyinlashtiradi. Ilovadan to'g'ridan-to'g'ri tashqi tizimga yuborish ilovani log tizimiga bog'laydi va tarmoq uzilsa loglar yo'qoladi."
  - q: "Production'da faqat `DATABASE_URL` o'zgardi (baza yangi hostga ko'chdi). Build/release/run bo'yicha nima qilinadi?"
    options:
      - "Ishlab turgan konteynerga kirib, config faylidagi qiymatni qo'lda tuzatib, restart qilish"
      - "Image'ni yangi qiymat bilan qayta build qilish, chunki config release paytida image ichida"
      - "O'sha build + yangi config'dan yangi release yaratilib, ishga tushiriladi"
      - "Hech narsa qilinmaydi: ishlab turgan process'lar o'zgargan env qiymatini o'zi o'qib oladi"
    answer: 2
    explain: "Release = build + config. Config o'zgarsa yangi release (yangi ID bilan) chiqadi, kod va artifact esa o'sha qoladi, shu sababli qayta build kerak emas. Release'ni joyida tahrirlash uni o'zgarmas deb olgan modelni buzadi va rollback'ni imkonsiz qiladi."
  - q: "`ops.docker.Engine` modelida `sigterm-yoq` servisini to'xtatish 10 soniya, `sigterm-bor` esa 2 soniya oldi (`shutdownSeconds: 2`). Servis jamoasi rolling update paytida har nusxa uchun kutish vaqtini qisqartirmoqchi. Nima qilish kerak?"
    options:
      - "Servisga SIGTERM handler qo'shish: yangi ulanishni to'xtatib, joriy so'rovlarni tugatib chiqish"
      - "Stop timeout'ni 1 soniyaga tushirish: Docker SIGKILL'ni ertaroq yuborib, kutishni qisqartiradi"
      - "Rolling update skriptida nusxalarni darhol `kill -9` bilan to'xtatib, kutishni yo'q qilish"
      - "Handler'siz qoldirish: 10 soniyalik grace period joriy so'rovlar tugashiga kafolat beradi"
    answer: 0
    explain: "Disposability: SIGTERM kelganda yangi so'rovlarni qabul qilishni to'xtatish, joriy so'rovlarni tugatish va chiqish. Timeout'ni qisqartirish yoki SIGKILL joriy so'rovlarni uzadi (foydalanuvchi xato ko'radi). Handler'siz 10 soniya kutish deploy'ni sekinlashtiradi va har safar so'rovlarni uzadi."
  - q: "Migratsiyani `ingest-api` image'idan boshqa, \"admin\" image'idan ishga tushirish va prod DB parolini dasturchi noutbukida saqlash taklif qilindi. Twelve-Factor XII nima deydi?"
    options:
      - "Bu to'g'ri: admin vazifalar ilovadan alohida image va alohida config bilan ishlashi kerak"
      - "Admin process ilova bilan bir xil build va config bilan, o'sha muhitda ishga tushadi"
      - "Migratsiyani ilova process'i har safar ishga tushganda o'zi bajarishi shart, alohida emas"
      - "Migratsiyalar uchun alohida repository ochib, uni ilovadan mustaqil versiyalash kerak"
    answer: 1
    explain: "Admin kod ilova kodi bilan birga yetkaziladi, shunda sxema va kod sinxron qoladi. Boshqa image yoki noutbukdagi nusxa versiyalar farqiga va credential tarqalishiga olib keladi. Kubernetes'da bu odatda o'sha image'dan Job (60-darsda Job, 79-darsda Helm hook, 41-darsda migratsiya strategiyasi)."
task:
  title: "Config'ni muhitdan tekshirib o'qish"
  prompt: |
    `parseConfig(env, schema)` funksiyasini to'ldiring. `env` - `process.env` o'rnidagi oddiy obyekt, `schema` - har kalit uchun `{ type: "string" | "int" | "bool", required?, default? }`.

    - Kalit berilmagan bo'lsa: `required` bo'lsa `errors`ga kalit nomi bor xabar qo'shing, aks holda `default` bo'lsa uni `config`ga qo'ying.
    - `int`: faqat butun son (`/^-?\d+$/`) qabul qilinadi, aks holda xato va `config`ga tushmaydi.
    - `bool`: `true`/`1` - `true`, `false`/`0` - `false` (harf kattaligi farq qilmaydi), boshqasi xato. `Boolean("false")` `true` beradi: starterdagi xato shu.
    - Birinchi xatoda to'xtamang: hamma xatoni bitta chaqiruvda qaytaring.

    Testlar bir nechta sxema bilan tekshiradi, shuning uchun kalit nomlarini qattiq yozmang.
  lang: ts
  starter: |
    type Spec = { type: "string" | "int" | "bool"; required?: boolean; default?: string | number | boolean };
    type Result = { config: Record<string, string | number | boolean>; errors: string[] };

    // env: process.env o'rnida oddiy obyekt. Hamma xatolarni to'plang, birinchisida to'xtamang.
    function parseConfig(env: Record<string, string | undefined>, schema: Record<string, Spec>): Result {
      const config: Result["config"] = {};
      const errors: string[] = [];
      for (const [key, spec] of Object.entries(schema)) {
        const raw = env[key];
        if (raw === undefined) {
          // TODO: required bo'lsa xato, aks holda default
          continue;
        }
        if (spec.type === "int") config[key] = Number(raw);
        else if (spec.type === "bool") config[key] = Boolean(raw); // TODO: "false" va "0" false bo'lishi kerak
        else config[key] = raw;
      }
      return { config, errors };
    }

    const schema: Record<string, Spec> = {
      DATABASE_URL: { type: "string", required: true },
      PORT: { type: "int", default: 3000 },
      DEBUG: { type: "bool", default: false },
    };
    const r = parseConfig({ PORT: "8080", DEBUG: "false" }, schema);
    console.log(JSON.stringify(r));
  solution: |
    type Spec = { type: "string" | "int" | "bool"; required?: boolean; default?: string | number | boolean };
    type Result = { config: Record<string, string | number | boolean>; errors: string[] };

    // env: process.env o'rnida oddiy obyekt. Hamma xatolarni to'plang, birinchisida to'xtamang.
    function parseConfig(env: Record<string, string | undefined>, schema: Record<string, Spec>): Result {
      const config: Result["config"] = {};
      const errors: string[] = [];
      for (const [key, spec] of Object.entries(schema)) {
        const raw = env[key];
        if (raw === undefined) {
          if (spec.required) errors.push(`${key}: majburiy, lekin berilmagan`);
          else if (spec.default !== undefined) config[key] = spec.default;
          continue;
        }
        if (spec.type === "int") {
          if (!/^-?\d+$/.test(raw)) errors.push(`${key}: butun son kutilgan, "${raw}" keldi`);
          else config[key] = Number(raw);
        } else if (spec.type === "bool") {
          const v = raw.toLowerCase();
          if (["true", "1"].includes(v)) config[key] = true;
          else if (["false", "0"].includes(v)) config[key] = false;
          else errors.push(`${key}: true/false/1/0 kutilgan, "${raw}" keldi`);
        } else config[key] = raw;
      }
      return { config, errors };
    }

    const schema: Record<string, Spec> = {
      DATABASE_URL: { type: "string", required: true },
      PORT: { type: "int", default: 3000 },
      DEBUG: { type: "bool", default: false },
    };
    const r = parseConfig({ PORT: "8080", DEBUG: "false" }, schema);
    console.log(JSON.stringify(r));
  solutionNotes: |
    - Config qiymatlari muhitda hamisha satr. `Boolean("false")` bo'sh bo'lmagan satr uchun `true` beradi, shuning uchun mantiqiy qiymatni aniq `true/1/false/0` ro'yxati bilan o'qing.
    - Xatolarni to'plash ishga tushganda barcha muammoni bir marta ko'rsatadi: dasturchi uch marta qayta ishga tushirib bittadan topmaydi. Fail fast: xato bo'lsa process ishga tushmaydi (`process.exit(1)`).
    - Sxema bilan tekshirish config'ni bitta joyga yig'adi: kodning qolgan qismi `process.env` ga tegmaydi va `config.port` raqam ekaniga ishonadi.
    - `default` faqat kalit berilmaganda qo'llanadi. `PORT=80a` kabi noto'g'ri qiymat jimgina default'ga aylanmaydi, xato bo'ladi.
  checklist:
    - "Berilmagan majburiy kalit xatoga tushadi, berilmagan ixtiyoriy kalit default oladi"
    - "`int` faqat butun sonlarni qabul qiladi, noto'g'ri qiymat config'ga tushmaydi"
    - "`bool` satrni aniq ro'yxat bo'yicha o'qiydi (`false` va `0` - false)"
    - "Barcha xatolar bitta natijada qaytadi"
---

## Muammo

`ingest-api` lokal noutbukda yaxshi ishlaydi. Staging'ga chiqarilganda ishga tushmaydi, chunki kodda `postgres://localhost/app` yozilgan. Uni tuzatib, production uchun alohida branch ochishdi, endi ikki branch'dagi kod faqat shu satr bilan farq qiladi. Production'da session'lar xotiradagi `Map`da turadi: uchta nusxa ishga tushirilgach foydalanuvchilar tasodifiy "tizimga kiring" sahifasiga tushadi. Deploy paytida eski nusxa o'ldirilganda ichidagi session'lar ham yo'qoladi. Loglar konteyner ichidagi `/var/log/ingest/app.log` fayliga yozilgani uchun `kubectl logs` bo'sh, fayl esa disk to'lguncha o'sadi. Migratsiyani esa kimdir noutbukidan production parolini kiritib ishga tushirgan.

Bu muammolarning har biri alohida xato emas, bitta sababning turli ko'rinishi: ilova o'zi ishlaydigan muhit haqida taxmin qiladi va muhitga moslashishni kodga yozadi. 2011 yilda Heroku muhandislari (Adam Wiggins boshchiligida) yuzlab ilovalarni boshqargan tajribadan o'n ikki qoidani chiqardi. Ular Docker va Kubernetes paydo bo'lishidan oldin yozilgan, lekin bugun ham "deploy'ga tayyor servis" talablarining asosi bo'lib qolgan: konteyner image, Kubernetes Deployment va CI/CD pipeline bu qoidalarni bajarishga qulay qilib yaratilgan. Bu dars Node.js servisini shu qoidalar bo'yicha qanday tuzishni va qoidalar buzilganda production'da aynan nima ko'rinishini ko'rsatadi.

## Asosiy g'oya

Twelve-Factor App - ilova uchun o'n ikkita talab. Ularni bir gapga yig'sa: ilova o'zini tashqi dunyodan ajratadi (config, backing service va log orqali), hech narsani o'zida saqlamaydi (stateless) va istalgan vaqtda ishga tushirilib o'chirilishi mumkin (disposable). Bunday ilovani platforma (Docker, Kubernetes) osongina ko'paytiradi, ko'chiradi va yangilaydi.

| # | Omil | Qisqa mazmun | Node.js `ingest-api` uchun |
|---|---|---|---|
| I | Codebase | Bitta repository, ko'p deploy | Bitta repo, bitta image: dev, staging va prod uchun bir xil kod |
| II | Dependencies | Bog'liqliklar aniq e'lon qilinadi va ajratiladi | `package.json` + `package-lock.json`, `npm ci`; tizimdagi global paketga tayanmaslik |
| III | Config | Deploy'ga qarab o'zgaradigan hamma narsa muhitda | `process.env.DATABASE_URL`, kodda emas |
| IV | Backing services | DB, navbat, kesh - ulanadigan resurs | PostgreSQL va Redis URL orqali; mahalliy yoki boshqariladigan servisga almashtirish kodni o'zgartirmaydi |
| V | Build, release, run | Uch bosqich qat'iy ajratiladi | Image build, config bilan release, process ishga tushishi |
| VI | Processes | Stateless va share-nothing | Session Redis'da, xotirada emas |
| VII | Port binding | Servis portni o'zi tinglaydi | Fastify yoki `node:http` `PORT` ni o'qib `listen` qiladi |
| VIII | Concurrency | Process turlari bo'yicha gorizontal masshtablash | `web` va `worker` alohida process turlari |
| IX | Disposability | Tez start, SIGTERM'da graceful stop | `process.on("SIGTERM")` |
| X | Dev/prod parity | Dev va prod orasidagi tafovut kichik | Lokalda ham PostgreSQL (SQLite emas) |
| XI | Logs | Log - hodisa oqimi | `stdout`ga JSON, bitta qator bitta hodisa |
| XII | Admin processes | Bir martalik vazifa shu kod va config bilan | Migratsiya o'sha image'dan |

### Config: III omil

Config - deploy'dan deploy'ga o'zgaradigan hamma narsa: backing service manzillari, tashqi servis credential'lari, hostname. Metodologiya config'ni koddan qat'iy ajratishni talab qiladi va tekshiruv uchun oddiy test beradi: repository istalgan daqiqada ochiq qilinsa, hech qanday credential sizib chiqmasligi kerak. Ilova ichki sozlamalari (route'lar jadvali, modullarni bog'lash) config emas: ular deploy'ga qarab o'zgarmaydi, shuning uchun kodda turadi.

Qiymatlar muhit o'zgaruvchilarida turadi. Config fayllari (`config/production.json`) tasodifan repository'ga tushishi, turli joyga tarqalib ketishi va tilga bog'liq bo'lishi mumkin. Yana bir nozik fikr: ko'p freymvorklar config'ni nomlangan guruhlarga (`development`, `test`, `production`) yig'adi. Staging, `qa` va har dasturchining preview muhiti paydo bo'lganda bu guruhlar ko'payadi. Twelve-Factor har o'zgaruvchini mustaqil boshqarishni taklif qiladi: har deploy o'z qiymatlar to'plamiga ega, "production rejimi" degan tushuncha yo'q (5-darsda muhitlar).

Muhit satrlar bilan ishlaydi, shuning uchun ishga tushganda qiymatlarni tekshirib, turini o'girib olish kerak. Kerakli o'zgaruvchi yo'q bo'lsa, process ishga tushmaydi (fail fast), aks holda xato birinchi so'rovda yoki tunda cron'da chiqadi.

### Processes: VI omil

Process'lar stateless va share-nothing: davom etishi kerak bo'lgan hamma narsa backing service'da turadi. Xotira va disk faqat bitta so'rov yoki vazifa ichidagi qisqa kesh uchun yaroqli: ilova keyingi so'rov shu nusxaga tushishiga kafolat bermaydi. Sticky session (foydalanuvchini doim bir nusxaga yo'naltirish) metodologiyada noto'g'ri deb ataladi: nusxa deploy'da o'chsa session baribir yo'qoladi, va balansirovka notekis bo'ladi. Session uchun Redis kabi vaqt cheklangan (TTL) saqlash mos.

### Disposability: IX omil

Process'lar istalgan vaqtda ishga tushirilishi va to'xtatilishi mumkin: deploy, autoscaling, node'ni bo'shatish, crash. Bunga ikki talab tegishli. Birinchisi, tez start: bir necha soniya. Ikkinchisi, SIGTERM kelganda graceful shutdown: web process yangi so'rovlarni qabul qilishni to'xtatadi (portni tinglashni yopadi), joriy so'rovlarni tugatadi va chiqadi. Worker uchun joriy vazifa navbatga qaytariladi. Signal tafsilotlari Linux kursining 57-58-darslarida, Kubernetes'dagi graceful shutdown esa 55-darsda.

### Build, release, run: V omil

Kod uch bosqichdan o'tadi. Build commit'ni bajariladigan paketga aylantiradi (bog'liqliklarni oladi, kompilyatsiya qiladi). Release build'ni shu deploy'ning config'i bilan birlashtiradi. Run process'larni tanlangan release bilan ishga tushiradi. Har release'ning noyob ID'si bor va u o'zgarmas: o'zgartirish yangi release yaratadi. Shuning uchun rollback oldingi release'ni qayta ishga tushirishdan iborat. Bu g'oya Continuous Delivery kitobidagi "bir marta build qil, hamma muhitga shu artifact bilan chiq" qoidasiga to'g'ri keladi: image bir xil, muhitlar faqat config bilan farq qiladi.

```mermaid
flowchart LR
  A["commit"] --> B["build: image"]
  B --> C["release v41: image + staging config"]
  B --> D["release v42: image + prod config"]
  C --> E["run: staging process'lari"]
  D --> F["run: prod process'lari"]
```

## Chuqurroq: qolgan omillar va nozik joylar

**Codebase (I).** Bitta ilova - bitta repository, ko'p deploy (dev, staging, prod). Bir nechta repository bir ilovani tashkil qilsa, bu tarqatilgan tizim, va har servis o'z repository'siga ega bo'lib o'z omillarini bajaradi. Umumiy kod kutubxona sifatida bog'liqlik bo'lib ulanadi.

**Dependencies (II).** Ilova hamma bog'liqliklarini aniq e'lon qiladi va ularni ajratadi. Node.js'da `package.json` va lockfile e'lon, `node_modules` ajratish vazifasini bajaradi. Tizimda global o'rnatilgan paketga yoki `curl` kabi utilitaga ishonish yashirin bog'liqlik: boshqa mashinada yo'q bo'lishi mumkin. Konteyner image shu ajratishni to'liq ta'minlaydi (17-darsdan).

**Backing services (IV).** Ma'lumotlar bazasi, navbat, kesh, SMTP servisi - ilovaga URL orqali ulanadigan resurslar. Kod mahalliy va tashqi servisni farqlamaydi: PostgreSQL'ni boshqariladigan servisga almashtirish faqat `DATABASE_URL` ni o'zgartirishdir. Kodda `if (isProd)` shartlari bo'lsa, bu omil buzilgan.

**Port binding (VII).** Ilova tashqi web serverga (Apache, Tomcat) qo'shilmaydi, HTTP'ni o'zi eksport qiladi: portni tinglaydi va `PORT` ni muhitdan oladi. Node.js'da bu tabiiy. Muhim narsa `localhost` emas, `0.0.0.0` da tinglash: konteyner ichida `127.0.0.1` ga bog'langan server tashqaridan ko'rinmaydi (15-darsda konteyner tarmog'i).

**Concurrency (VIII).** Masshtablash process modeli bilan: process turlari (`web`, `worker`) alohida ko'paytiriladi. Bitta Node.js process bitta event loop, shuning uchun gorizontal (ko'p nusxa) masshtablash tabiiy yo'l. `ingest-api` (`web`) va `worker` turlari bir xil kod bazasidan, lekin turli buyruq bilan ishga tushadi.

**Dev/prod parity (X).** Dev va production orasidagi uch tafovut: vaqt (kod haftalar o'tib chiqadi), odamlar (dasturchi yozadi, boshqasi deploy qiladi) va asboblar (lokalda SQLite, production'da PostgreSQL). Uchalasini qisqartirish kerak: tez-tez deploy (1-darsdagi kichik partiyalar), kodni yozgan odam production'ni ham kuzatadi, va bir xil turdagi backing service. Metodologiya yengil o'rnini bosuvchini (SQLite) ishlatishni ham tavsiya etmaydi, chunki turli adapterlar orasidagi nozik farqlar faqat production'da chiqadi. Hozir Docker bilan lokalda ham haqiqiy PostgreSQL ishga tushirish oson (29-darsda Compose steki).

**Logs (XI).** Log - butun process'lar va servislar chiqish oqimlaridan yig'ilgan vaqt bo'yicha tartiblangan hodisalar oqimi. Ilova o'z oqimining marshrutiga yoki saqlanishiga aralashmaydi: har process hodisalarni bufersiz `stdout`ga yozadi. Lokalda dasturchi uni terminalda ko'radi. Production'da muhit oqimni ushlab, boshqalar bilan yig'adi va ko'rish hamda arxiv tizimlariga yo'naltiradi. Docker `stdout` va `stderr` ni logging driver orqali oladi, Kubernetes'da `kubectl logs` shundan o'qiydi. Har hodisani bitta qator JSON qilish keyingi qidiruvni osonlashtiradi (101-darsda strukturali loglar).

**Admin processes (XII).** Migratsiya, REPL, bir martalik skript ilovaning oddiy process'lari bilan bir xil release, bir xil config va bir xil muhitda ishlaydi. Admin kod ilova kodi bilan birga yetkaziladi, shunda sxema va kod sinxron qoladi.

## Misol: Node.js servis va laboratoriya

### Real servis: config, port va SIGTERM

Quyidagi `server.mjs` omillarni bajaradigan eng kichik servis: config'ni muhitdan oladi va majburiy qiymat yo'q bo'lsa chiqadi, portni `PORT` dan oladi, loglarni `stdout`ga JSON qilib yozadi va SIGTERM'da graceful yopiladi.

```ts
import http from "node:http";

const required = ["DATABASE_URL"];
const missing = required.filter((k) => !process.env[k]);
if (missing.length) {
  console.error(JSON.stringify({ level: "fatal", msg: "missing env", missing }));
  process.exit(1);
}

const port = Number(process.env.PORT ?? 3000);
const server = http.createServer((req, res) => {
  console.log(JSON.stringify({ level: "info", msg: "request", url: req.url }));
  res.end("ok\n");
});
server.listen(port, () => console.log(JSON.stringify({ level: "info", msg: "listening", port })));

process.on("SIGTERM", () => {
  console.log(JSON.stringify({ level: "info", msg: "SIGTERM, draining" }));
  server.close(() => {
    console.log(JSON.stringify({ level: "info", msg: "closed" }));
    process.exit(0);
  });
});
```

Real Node.js 22 da, avval `DATABASE_URL`siz, keyin u bilan ishga tushirib, so'rov yuborib va SIGTERM bilan to'xtatib:

```bash
node server.mjs; echo "exit=$?"
DATABASE_URL=postgres://x PORT=4318 node server.mjs > out.log 2>&1 &
pid=$!; sleep 1; curl -s localhost:4318/health; kill -TERM $pid; sleep 0.5; cat out.log
```

```text
{"level":"fatal","msg":"missing env","missing":["DATABASE_URL"]}
exit=1
ok
{"level":"info","msg":"listening","port":4318}
{"level":"info","msg":"request","url":"/health"}
{"level":"info","msg":"SIGTERM, draining"}
{"level":"info","msg":"closed"}
```

Birinchi ishga tushirishda process 1 kod bilan chiqdi va nima yetishmasligini aytdi. Ikkinchisida servis portni tingladi, so'rovga javob berdi, SIGTERM kelganda yangi ulanishlarni yopdi va 0 kod bilan chiqdi.

### Konteynerda: `docker stop`

Xuddi shu faylni konteynerda ishga tushiramiz: avval handler'siz variant (`nohandler.mjs`, faqat `listen`), keyin yuqoridagisi (`server.mjs`). Docker Engine 29, image `node:22-alpine`. Har konteynerni `docker stop` bilan to'xtatib, vaqtni va exit kodni o'lchaymiz.

```bash
for v in nohandler server; do
  docker run -d --name api-$v -e PORT=8080 -e DATABASE_URL=postgres://x \
    -v "$PWD/$v.mjs:/app/main.mjs:ro" node:22-alpine node /app/main.mjs >/dev/null
  sleep 1; start=$(date +%s.%N); docker stop api-$v >/dev/null; end=$(date +%s.%N)
  printf "%s: exit=%s stop=%.1fs\n" $v $(docker inspect -f "{{.State.ExitCode}}" api-$v) $(echo "$end - $start" | bc)
  docker rm api-$v >/dev/null
done
```

```text
nohandler: exit=137 stop=10.1s
server: exit=0 stop=0.2s
```

Handler'siz Node.js konteynerda PID 1. Kernel PID 1 uchun signal'ning default harakatini (jarayonni tugatish) qo'llamaydi: handler yo'q bo'lsa SIGTERM e'tiborsiz qoladi (Linux kursining 93-darsi). `docker stop` SIGTERM yuboradi, 10 soniya kutadi (default grace period) va SIGKILL yuboradi: exit kodi 128 + 9 = 137. Rolling update'da har nusxa uchun shu 10 soniya kutish va joriy so'rovlar uzilishi bo'ladi. Handler'li variant soniyaning bir bo'lagida 0 kod bilan yopildi. Kubernetes'da bu muddat `terminationGracePeriodSeconds` (30 soniya default, 55-darsda).

### Laboratoriyada: config tekshiruvi

Config tekshiruvini `ops run`da sinaymiz: hamma yo'q kalitlarni bir yo'la ko'rsatadigan `loadConfig`.

```ops run
// III. Config: muhitdan o'qish va ishga tushganda tekshirish
type Config = { port: number; databaseUrl: string; logLevel: string; queueUrl: string };
function loadConfig(env: Record<string, string | undefined>): Config {
  const missing = ["DATABASE_URL", "QUEUE_URL"].filter((k) => !env[k]);
  if (missing.length) throw new Error("env yetishmaydi: " + missing.join(", "));
  const port = Number(env.PORT ?? 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("PORT noto'g'ri: " + env.PORT);
  return { port, databaseUrl: env.DATABASE_URL!, queueUrl: env.QUEUE_URL!, logLevel: env.LOG_LEVEL ?? "info" };
}
const tries: Record<string, string>[] = [
  {},
  { DATABASE_URL: "postgres://db/app", QUEUE_URL: "redis://q", PORT: "80a" },
  { DATABASE_URL: "postgres://db/app", QUEUE_URL: "redis://q" },
];
for (const env of tries) {
  try { console.log("ok  ", JSON.stringify(loadConfig(env))); } catch (e) { console.log("fail", (e as Error).message); }
}
```

```text
fail env yetishmaydi: DATABASE_URL, QUEUE_URL
fail PORT noto'g'ri: 80a
ok   {"port":3000,"databaseUrl":"postgres://db/app","queueUrl":"redis://q","logLevel":"info"}
```

`PORT=80a` kabi qiymat `Number("80a")` orqali `NaN` bo'ladi va jimgina ishlamaydi: tekshiruvsiz servis `listen(NaN)` da tasodifiy xato beradi. Uchinchi chaqiruvda config to'liq va `PORT` default 3000.

### Laboratoriyada: stateless

Endi `ingest-api` ning uchta nusxasi va 10 foydalanuvchi. Balansirovka tasodifiy (`ops.prng`), har foydalanuvchi 30 marta so'rov yuboradi. Birinchi variantda session har nusxaning xotirasida, ikkinchisida umumiy Redis'da (modelda oddiy `Map`). "Yo'qolgan session" - foydalanuvchi avval ko'rilgan, lekin hozirgi nusxada session topilmagan holatlar.

```ops run
// 2) VI. Processes: xotiradagi holat va 3 ta nusxa (so'rovlar nusxalarga tasodifiy taqsimlanadi)
const rnd = ops.prng(7);
class Instance { sessions = new Map<string, number>(); constructor(public name: string) {} }
function simulate(shared: boolean) {
  const inst = [new Instance("api-1"), new Instance("api-2"), new Instance("api-3")];
  const redis = new Map<string, number>();
  let lost = 0, total = 0;
  const route = () => inst[Math.floor(rnd() * 3)];
  const call = (user: string) => {
    const store = shared ? redis : route().sessions;
    total++;
    if (!store.has(user)) { if (calls.get(user)) lost++; store.set(user, 0); }
    store.set(user, store.get(user)! + 1);
    calls.set(user, (calls.get(user) ?? 0) + 1);
  };
  const calls = new Map<string, number>();
  for (let i = 0; i < 300; i++) call("user-" + (i % 10));
  return { holat: shared ? "Redis (umumiy)" : "xotirada (har nusxada alohida)", "so'rovlar": total, "yo'qolgan session": lost };
}
ops.table([simulate(false), simulate(true)]);
```

```text
 holat                          | so'rovlar | yo'qolgan session
--------------------------------+-----------+-------------------
 xotirada (har nusxada alohida) | 300       | 20
 Redis (umumiy)                 | 300       | 0
```

Xotirada saqlashda har foydalanuvchi uchun session ko'pi bilan har nusxada bir marta qayta yaratiladi: 10 foydalanuvchi x 2 qo'shimcha nusxa = 20 ta "yo'qolgan session" (real ilovada bu foydalanuvchi "chiqib ketishi"). Umumiy saqlashda nol. Deploy paytida nusxalar o'chganda xotiradagi session'lar ham yo'qoladi, Redis'dagilar esa qoladi.

### Laboratoriyada: graceful stop

`ops.docker.Engine` real `docker stop` xatti-harakatini modellaydi: handler'siz servis uchun 10 soniya grace period va SIGKILL, handler'li servis uchun `shutdownSeconds` ichida yopilish.

```ops run
// 3) IX. Disposability: SIGTERM'ni qayta ishlamaydigan va qayta ishlaydigan servis
const e = new ops.docker.Engine();
e.run("ingest-api:1", { name: "sigterm-yoq", app: {} });
e.run("ingest-api:1", { name: "sigterm-bor", app: { handlesSigterm: true, shutdownSeconds: 2 } });
e.advance(5);
for (const n of ["sigterm-yoq", "sigterm-bor"]) {
  const r = e.stop(n);
  console.log(n, JSON.stringify(r));
}
```

```text
sigterm-yoq {"exitCode":137,"seconds":10}
sigterm-bor {"exitCode":0,"seconds":2}
```

Model real chiqish bilan mos: handler'siz servis 10 soniyadan keyin 137 bilan, handler'li 2 soniyada 0 bilan chiqdi. Modelda `shutdownSeconds` faraz: real servisda bu joriy so'rovlarning eng uzoq davom etishi.

### Mashq: config'ni tekshirib o'qish

Starter `Boolean(raw)` ishlatadi, `"false"` ni `true` deb oladi, xatolarni yig'maydi va majburiy kalitni tekshirmaydi. Uni to'g'rilang.

```ops run
type Spec = { type: "string" | "int" | "bool"; required?: boolean; default?: string | number | boolean };
type Result = { config: Record<string, string | number | boolean>; errors: string[] };

// env: process.env o'rnida oddiy obyekt. Hamma xatolarni to'plang, birinchisida to'xtamang.
function parseConfig(env: Record<string, string | undefined>, schema: Record<string, Spec>): Result {
  const config: Result["config"] = {};
  const errors: string[] = [];
  for (const [key, spec] of Object.entries(schema)) {
    const raw = env[key];
    if (raw === undefined) {
      // TODO: required bo'lsa xato, aks holda default
      continue;
    }
    if (spec.type === "int") config[key] = Number(raw);
    else if (spec.type === "bool") config[key] = Boolean(raw); // TODO: "false" va "0" false bo'lishi kerak
    else config[key] = raw;
  }
  return { config, errors };
}

const schema: Record<string, Spec> = {
  DATABASE_URL: { type: "string", required: true },
  PORT: { type: "int", default: 3000 },
  DEBUG: { type: "bool", default: false },
};
const r = parseConfig({ PORT: "8080", DEBUG: "false" }, schema);
console.log(JSON.stringify(r));
```

```ops test
const S: Record<string, Spec> = {
  DATABASE_URL: { type: "string", required: true },
  QUEUE_URL: { type: "string", required: true },
  PORT: { type: "int", default: 3000 },
  DEBUG: { type: "bool", default: false },
};
check("majburiy kalit yo'q bo'lsa xato matnida kalit nomi bor", () =>
  parseConfig({ QUEUE_URL: "redis://q" }, S).errors.some((e) => e.includes("DATABASE_URL")));
check("bir nechta xato birdan qaytadi", () => parseConfig({}, S).errors.length === 2);
check("default qo'llanadi", () => {
  const c = parseConfig({ DATABASE_URL: "d", QUEUE_URL: "q" }, S).config;
  return c.PORT === 3000 && c.DEBUG === false;
});
check("DEBUG=false va DEBUG=0 false bo'ladi", () =>
  parseConfig({ DATABASE_URL: "d", QUEUE_URL: "q", DEBUG: "false" }, S).config.DEBUG === false &&
  parseConfig({ DATABASE_URL: "d", QUEUE_URL: "q", DEBUG: "0" }, S).config.DEBUG === false);
check("PORT=80a butun son emas: xato, config'ga tushmaydi", () => {
  const r = parseConfig({ DATABASE_URL: "d", QUEUE_URL: "q", PORT: "80a" }, S);
  return r.errors.length === 1 && r.errors[0].includes("PORT") && !("PORT" in r.config);
});
check("boshqa sxema bilan ishlaydi", () => {
  const r = parseConfig({ WORKERS: "4", VERBOSE: "TRUE" }, { WORKERS: { type: "int", required: true }, VERBOSE: { type: "bool" }, NAME: { type: "string", default: "worker" } });
  return r.errors.length === 0 && r.config.WORKERS === 4 && r.config.VERBOSE === true && r.config.NAME === "worker";
});
```

## Qachon qo'llamaslik kerak

- **Hamma narsani muhit o'zgaruvchisiga solmang.** Uzun ko'p qatorli qiymatlar (sertifikat, JSON config) va sirlar muhit o'zgaruvchisida noqulay: ular `ps`, crash dump va `/proc/<pid>/environ` orqali ko'rinishi mumkin. Katta yoki maxfiy qiymatlar uchun fayl (secret mount) mos, ilova faqat uning yo'lini muhitdan oladi (61-darsda ConfigMap va Secret, 115-darsda secret management).
- **Metodologiya 2011 yilda yozilgan.** Unda Kubernetes, sidecar, service mesh va serverless yo'q. U baribir maqsadga mos, lekin omillarni dogma emas, tekshiruv ro'yxati sifatida ishlating. Ba'zi qismlar o'zgardi: masalan, ko'p muhitda konfiguratsiya ConfigMap va Secret orqali beriladi, bu esa asosan o'sha g'oya (muhit orqali), faqat boshqa mexanizm bilan.
- **Stateful servislar.** PostgreSQL yoki Redis'ning o'zi stateless emas va ularni twelve-factor ilova qatoriga qo'yib bo'lmaydi. Ular backing service: ularga alohida qoidalar (backup, PersistentVolume, StatefulSet) kerak (59-darsda StatefulSet, 68-darsda PersistentVolume).
- **Sticky session bir martalik yechim sifatida.** Ba'zan WebSocket yoki eski ilova uchun zarur. Lekin u masshtablash va deploy'da session yo'qolishini hal qilmaydi: bu qarz sifatida qayd qilinishi kerak.
- **Barcha omillar bir kunda amalga oshmaydi.** Mavjud ilovani avval config va logs'dan boshlang (eng arzon va eng katta foyda), keyin stateless va disposability.

## Production'da

- Ishga tushganda config'ni sxema bilan tekshiring va hamma xatoni birdan chiqarib `process.exit(1)` qiling: Kubernetes'da bu `CrashLoopBackOff` bilan darhol ko'rinadi (50-darsda), tunda tasodifiy xato emas.
- Qiymatlar o'zgarmas ekanini tekshiring: image'da config yo'q (`docker history` va image ichida `.env` bo'lmasin), bir image hamma muhitga boradi.
- SIGTERM'ni sinab ko'ring: `docker stop` vaqtini o'lchang. 10 soniya va exit kodi 137 - handler yo'q belgisi. Node.js 19 dan boshlab `server.close()` bo'sh (idle) keep-alive ulanishlarni o'zi yopadi, faol so'rovlar tugaguncha esa kutadi; uzoq cho'zilgan so'rovlar bo'lsa grace period ichida ulanishlarni majburan yopish (`server.closeAllConnections()`) kerak bo'lishi mumkin.
- Process'lar sonini ishonch bilan o'zgartira olish uchun: ikki nusxa ishga tushirib, bir-birining holatini ko'rmasligini tekshiring (stateless testi).
- Loglarni `docker logs` yoki `kubectl logs` orqali ko'ra olishingizni tekshiring: fayl yo'q, hamma narsa `stdout`da. Har qator bitta JSON obyekti.
- Migratsiya va bir martalik vazifalar o'sha image va config bilan ishga tushadi (Job yoki `docker run --rm`).

## Xulosa

- Twelve-Factor ilovani muhitdan ajratadi: config muhit o'zgaruvchilarida, backing service'lar URL bilan, loglar `stdout`da, process'lar stateless va disposable.
- Config'ni ishga tushganda sxema bilan tekshiring va hamma xatoni birdan ko'rsating. Muhit qiymatlari satr: `Boolean("false")` `true` beradi.
- Xotiradagi holat bir nechta nusxada buziladi va deploy'da yo'qoladi: session va kesh umumiy backing service'ga ko'chadi.
- Handler'siz Node.js konteynerda PID 1 bo'lsa SIGTERM'ni e'tiborsiz qoldiradi: `docker stop` 10 soniya kutib, 137 bilan o'ldiradi. Handler yangi ulanishlarni to'xtatib, joriy so'rovlarni tugatadi.
- Release = build + config va o'zgarmas: config o'zgarsa yangi release chiqadi, image qayta build qilinmaydi.
