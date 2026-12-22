---
n: 28
slug: compose-dev
title: "Compose bilan dev muhit: override fayllar, profiles va watch"
summary: "Bitta stek uchun dev, CI va production-ga o'xshash konfiguratsiyalarni nusxalamasdan boshqarish: `compose.yaml` va avtomatik yuklanadigan `compose.override.yaml`, `-f` bilan fayllarni birlashtirish va merge qoidalari (scalar almashadi, `environment` kalit bo'yicha, `ports` qo'shiladi, `command` almashadi), `!reset` va `!override`, `docker compose config`. `profiles` bilan ixtiyoriy servislar (`psql`, `redis-cli`) va `docker compose run` ning avtomatik profili. `develop.watch` (`sync`, `sync+restart`, `rebuild`) va Node.js PID 1 tufayli restart 11 soniya kechikishi (`init: true` bilan 1.7 soniya). Real `docker compose` chiqishlari va merge modeli."
duration: 55
sources:
  - id: compose-merge
    note: "`compose.override.yaml` avtomatik yuklanishi, `-f` tartibi, merge qoidalari (mapping, sequence, `command`, unique resources), `!reset` va `!override`, nisbiy yo'llar birinchi fayl katalogiga nisbatan"
  - id: compose-profiles
    note: "`profiles` atributi, `--profile` va `COMPOSE_PROFILES`, ochiq nomlangan servisning profili avtomatik yoqilishi, profili bor servisga `depends_on`"
  - id: compose-watch
    note: "`develop.watch` qoidalari: `sync`, `sync+restart`, `rebuild`; `path`, `target`, `ignore`; talablar (`stat`, `mkdir`, `rmdir`, yozish huquqi)"
quiz:
  - q: "Katalogda `compose.yaml` va `compose.override.yaml` bor. `docker compose up -d` (bayroqsiz) qaysi konfiguratsiyani ishga tushiradi?"
    options:
      - "Faqat `compose.yaml`: override fayli `-f` bilan ko'rsatilgandagina yuklanadi"
      - "Faqat `compose.override.yaml`: u keyingi fayl sifatida asosiyni almashtiradi"
      - "Ikkalasini birlashtirib: `compose.yaml` asos, override uning ustiga qo'yiladi"
      - "Compose xato beradi: ikkita fayl bo'lsa qaysi biri kerakligini `-f` bilan aytish shart"
    answer: 2
    explain: "`-f` bo'lmasa Compose joriy katalog (va ota kataloglar) bo'yicha `compose.yaml` va ixtiyoriy `compose.override.yaml` ni qidiradi va birlashtiradi. Shuning uchun dev'ga xos narsalar (host port, bind mount, debug) override'da turadi va dasturchi hech narsa yozmaydi."
  - q: "CI skriptida `docker compose -f compose.yaml -f compose.ci.yaml up -d` ishlatilyapti. Dev sozlamalari (`compose.override.yaml` dagi `ports`, bind mount) CI'ga ham ta'sir qiladimi?"
    options:
      - "Yo'q: `-f` berilganda `compose.override.yaml` avtomatik yuklanmaydi"
      - "Ha: `compose.override.yaml` ro'yxat oxiriga o'zi qo'shilib ishlaydi"
      - "Ha, lekin undan faqat `ports` va `volumes` bo'limlari olinadi"
      - "Faqat `COMPOSE_FILE` o'rnatilmagan bo'lsa, u holda override qo'shiladi"
    answer: 0
    explain: "Aniq `-f` ro'yxati avtomatik qidiruvni o'chiradi. Aynan shu CI uchun foydali: dev uchun yozilgan override CI'ga tushmaydi. Fayl tartibi muhim: keyingi fayl oldingisini bosadi."
  - q: "Dev override'da `ingest-api` uchun `ports: [\"127.0.0.1:3028:3000\"]` bor. CI uchun bu portni olib tashlamoqchisiz (runner'da port band bo'lishi mumkin). `compose.ci.yaml` ga `ports: []` yozdingiz, lekin `docker compose config` portni hamon ko'rsatadi. Nima qilish kerak?"
    options:
      - "`ports: null` yozish: bo'sh qiymat asosiy fayldagi ro'yxatni o'chiradi"
      - "`ports: !reset []` yozish: oddiy `[]` merge'da hech narsani o'chirmaydi"
      - "Stekni `docker compose down` qilib, `ports: []` bilan qaytadan `up` qilish"
      - "Portni asosiy fayldan o'chirish: override'dagi portni boshqa fayl olib tashlay olmaydi"
    answer: 1
    explain: "Sequence merge qoidasi: override ro'yxati oldingisiga qo'shiladi. Bo'sh ro'yxat qo'shiladigan hech narsa bermaydi. `!reset` tegi qiymatni tur bo'yicha default'ga (bo'sh ro'yxat yoki `null`) qaytaradi. Ro'yxatni butunlay boshqasiga almashtirish kerak bo'lsa `!override` ishlatiladi. Real `docker compose config` shu natijani ko'rsatadi (laboratoriya modeli esa bu teglarni e'tiborsiz qoldiradi)."
  - q: "`psql` servisida `profiles: [tools]` bor. `docker compose up -d` uni ishga tushirmaydi, lekin `docker compose run --rm psql -c \"select 1\"` `--profile` yozmasdan ishladi. Nega?"
    options:
      - "`run --rm` bir martalik konteyner ochgani uchun profil filtri unga qo'llanmaydi"
      - "`psql` va `db` bir xil image ishlatgani uchun `psql` profili e'tiborsiz qoladi"
      - "`compose.yaml` dagi `tools` profili `run` buyrug'i uchun default faol sanaladi"
      - "Buyruqda nomi aniq ko'rsatilgan servisning profili o'sha chaqiruvda avtomatik yoqiladi"
    answer: 3
    explain: "Profili bor servis `up` da o'z-o'zidan ishga tushmaydi, lekin uni nomi bilan chaqirsangiz (`run`, `up psql`) Compose profilni o'zi yoqadi. Shu sababli bir martalik asboblar (psql, migratsiya, seed) profil ichiga qo'yiladi. Shu servis bog'liq bo'lgan boshqa profilli servis esa bu qoidaga kirmaydi."
  - q: "`develop.watch` da `./src` uchun `sync`, `package.json` uchun `rebuild` yozilgan. Nega `package.json` o'zgarganda `sync` yetarli emas?"
    options:
      - "`sync` faqat `.js` va `.ts` kabi manba fayllarni nusxalaydi, JSON'ni o'tkazib yuboradi"
      - "`sync` `./src` qoidasiga band, bitta servisda ikkinchi `sync` yo'li ishlamaydi"
      - "`node_modules` image build'ida o'rnatiladi, yangi paket uchun qayta build kerak"
      - "`rebuild` shunchaki tezroq ishlaydi, `sync` bilan ham paketlar o'zi o'rnatilardi"
    answer: 2
    explain: "`sync` faqat faylni nusxalaydi. Yangi paket `npm ci` natijasi sifatida image qatlamida paydo bo'ladi, shuning uchun `package.json` o'zgarsa `rebuild` (xuddi `up --build`) kerak: yangi image yig'iladi va konteyner qayta yaratiladi. Build cache'dan foydalanish uchun Dockerfile'da `COPY package*.json` ni kod nusxasidan oldin qo'yish muhim (18-dars)."
  - q: "`sync+restart` qoidasi konfiguratsiya o'zgarganda konteynerni qayta ishga tushirdi, lekin bu 11.3 soniya oldi. `init: true` qo'shilgach 1.7 soniya bo'ldi. Sabab nima?"
    options:
      - "`init: true` image'ni ixchamroq qayta yig'adi, shu sabab konteyner tezroq o'chadi"
      - "`init: true` Compose'ga eski va yangi konteynerni parallel almashtirishga ruxsat beradi"
      - "Node.js ochiq ulanishlarni 10 soniya yopadi, tini esa ularni darhol majburan uzadi"
      - "PID 1 bo'lgan Node SIGTERM'da to'xtamaydi, `init` signalni yetkazadi"
    answer: 3
    explain: "Linux kernel PID 1 jarayoniga o'zi o'rnatgan handler'i bo'lmagan signalni yubormaydi (14 va 22-darslar). Node'da SIGTERM handler'i yo'q. Natijada `docker stop` standart 10 soniyalik timeout'ni to'liq kutadi. `init: true` Docker'ning tini'sini PID 1 qiladi: u SIGTERM'ni Node'ga uzatadi, Node default amal bilan darhol chiqadi."
task:
  title: "Compose merge qoidalari"
  prompt: |
    `mergeService(base, over)` funksiyasini yozing: u `compose.yaml` dagi servis tavsifini `compose.override.yaml` dagi bilan birlashtiradi. Qoidalar:

    - `image` va `command` (massiv): override qiymati asosiyni **almashtiradi** (qo'shilmaydi).
    - `environment` (obyekt): kalit bo'yicha birlashadi, override ustun.
    - `ports` (satrlar ro'yxati): ikkala ro'yxat ketma-ket qo'shiladi, aynan bir xil yozuv bir marta qoladi.
    - `volumes` (`"manba:target"` satrlari): konteynerdagi `target` yo'li bo'yicha birlashadi, o'sha yo'l uchun override yozuvi asosiyni almashtiradi.
    - Argumentlar mutatsiya qilinmaydi.

    Starter oddiy `{ ...base, ...over }` qiladi (bu `environment` va `ports` ni yo'qotadi). Testlar qo'lda tuzilgan holatlarni va `ops.compose` modelining merge natijasini solishtiradi.
  lang: ts
  starter: |
    type Svc = { image?: string; command?: string[]; environment?: Record<string, string>; ports?: string[]; volumes?: string[] };

    // Compose merge qoidalari (docker compose -f compose.yaml -f compose.override.yaml):
    // - image, command: override qiymati almashtiradi
    // - environment: kalit bo'yicha birlashadi, override ustun
    // - ports: ikkala ro'yxat ketma-ket qo'shiladi (aynan bir xil yozuv bir marta qoladi)
    // - volumes: konteynerdagi yo'l (target) bo'yicha birlashadi, override ustun
    function mergeService(base: Svc, over: Svc): Svc {
      // TODO
      return { ...base, ...over };
    }

    const base: Svc = { image: "ingest-api", command: ["node", "dist/server.js"], environment: { LOG_LEVEL: "info", TZ: "UTC" }, ports: ["3000:3000"], volumes: ["pgdata:/data", "./conf:/app/conf"] };
    const dev: Svc = { command: ["node", "--watch", "src/server.js"], environment: { LOG_LEVEL: "debug" }, ports: ["9229:9229"], volumes: ["./src:/app/src", "./dev-conf:/app/conf"] };
    console.log(JSON.stringify(mergeService(base, dev)));
  solution: |
    type Svc = { image?: string; command?: string[]; environment?: Record<string, string>; ports?: string[]; volumes?: string[] };

    // Compose merge qoidalari (docker compose -f compose.yaml -f compose.override.yaml):
    // - image, command: override qiymati almashtiradi
    // - environment: kalit bo'yicha birlashadi, override ustun
    // - ports: ikkala ro'yxat ketma-ket qo'shiladi (aynan bir xil yozuv bir marta qoladi)
    // - volumes: konteynerdagi yo'l (target) bo'yicha birlashadi, override ustun
    function mergeService(base: Svc, over: Svc): Svc {
      const out: Svc = { ...base, ...over };
      if (base.environment || over.environment) out.environment = { ...base.environment, ...over.environment };
      if (base.ports || over.ports) out.ports = [...new Set([...(base.ports ?? []), ...(over.ports ?? [])])];
      if (base.volumes || over.volumes) {
        const byTarget = new Map<string, string>();
        for (const v of [...(base.volumes ?? []), ...(over.volumes ?? [])]) byTarget.set(v.split(":")[1] ?? v, v);
        out.volumes = [...byTarget.values()];
      }
      return out;
    }

    const base: Svc = { image: "ingest-api", command: ["node", "dist/server.js"], environment: { LOG_LEVEL: "info", TZ: "UTC" }, ports: ["3000:3000"], volumes: ["pgdata:/data", "./conf:/app/conf"] };
    const dev: Svc = { command: ["node", "--watch", "src/server.js"], environment: { LOG_LEVEL: "debug" }, ports: ["9229:9229"], volumes: ["./src:/app/src", "./dev-conf:/app/conf"] };
    console.log(JSON.stringify(mergeService(base, dev)));
  solutionNotes: |
    - Spetsifikatsiya uch xil qoida beradi: mapping (`environment`) kalit bo'yicha birlashadi, sequence (`ports`) qo'shiladi, istisno sifatida `command` almashadi va "unique resources" (`volumes`, `ports`) unikal kalit bo'yicha.
    - `volumes` uchun kalit konteyner yo'li (`split(":")[1]`): bir yo'lga ikkita mount bo'lishi mumkin emas, shuning uchun override mount asosiyni almashtiradi. `Map.set` mavjud kalitni o'z o'rnida yangilaydi, tartib barqaror.
    - `ports` uchun to'liq unikal kalit `{ip, target, published, protocol}`. Dars modelida satr butunlay bir xil bo'lsa bir marta qoladi: `Set` shuni beradi.
    - `{ ...base, ...over }` birinchi qadam sifatida qolsin (scalar va `command` uchun), keyin maxsus maydonlarni ustidan yozing. Yangi obyekt qaytarilgani uchun argumentlar mutatsiya bo'lmaydi.
  checklist:
    - "image va command almashtiriladi"
    - "environment kalit bo'yicha birlashadi, override ustun"
    - "ports qo'shiladi, dublikat bir marta"
    - "volumes target bo'yicha birlashadi"
    - "base va over mutatsiya qilinmaydi"
---

## Muammo

Lokal muhitda `ingest-api` uchun kerak narsalar production'dagidan farq qiladi. Dasturchiga kod o'zgarganda tez yangilanish, host'da ochiq port, debug log darajasi, `psql` kabi yordamchi asboblar kerak. CI runner'da esa ochiq portlar va bind mount zararli (boshqa job bilan port to'qnashadi). Production'ga yaqin tekshiruvda bularning hech biri bo'lmasligi kerak. Jamoalar odatda buni `compose.dev.yml`, `compose.ci.yml`, `compose.prod.yml` kabi uchta to'liq nusxa bilan hal qiladi. Bir oy ichida ular bir-biridan chetlashadi: bazaga yangi parol faqat bittasiga yoziladi, kimdir PostgreSQL versiyasini ikkitasida yangilaydi, uchinchisida unutadi. Natijada "dev'da ishlayapti, CI'da yo'q".

Compose buni ikki mexanizm bilan hal qiladi. Birinchisi, bitta asos fayl va unga ustidan qo'yiladigan kichik override fayllar (farqlar faqat o'sha yerda). Ikkinchisi, ixtiyoriy servislar uchun `profiles`. Uchinchisi dev tajribasini tezlashtiradi: `develop.watch` kod o'zgarganda konteynerni o'zi yangilaydi. Bu dars uchalasini va ularning aniq qoidalarini beradi.

## Asosiy g'oya

### Asos fayl va override

`docker compose up` bayroqsiz ishga tushirilsa, Compose joriy katalogdan (va ota kataloglardan) `compose.yaml` va ixtiyoriy `compose.override.yaml` ni topib birlashtiradi. Odat bo'yicha asos faylda hamma muhitga umumiy narsalar turadi (image'lar, healthcheck'lar, bog'liqliklar), override'da esa faqat dev'ga xoslari: host portlar, bind mount, debug sozlamalari. Boshqa fayllar `-f` bilan beriladi: `docker compose -f compose.yaml -f compose.ci.yaml up`. Muhim: aniq `-f` ro'yxati avtomatik qidiruvni o'chiradi, shuning uchun bunday ishga tushirishda `compose.override.yaml` qatnashmaydi. Fayllar tartibi bilan qo'llanadi: keyingisi oldingisini bosadi. Ro'yxatni `COMPOSE_FILE` o'zgaruvchisida ham berish mumkin.

### Merge qoidalari

Spetsifikatsiya besh xil qoida beradi:

| Tur | Misol | Qoida |
|---|---|---|
| scalar | `image`, `build`, `restart` | override almashtiradi |
| mapping | `environment`, `labels` | kalit bo'yicha birlashadi, override ustun |
| sequence | `expose`, `dns`, `tmpfs` | override qiymatlari oxiriga qo'shiladi |
| shell buyrug'i | `command`, `entrypoint`, `healthcheck.test` | override to'liq almashtiradi, qo'shilmaydi |
| unikal resurs | `ports`, `volumes`, `secrets`, `configs` | unikal kalit bo'yicha: bir kalit uchun almashadi, yangilari qo'shiladi |

`volumes` uchun kalit konteynerdagi yo'l (`target`): bir yo'lga ikki mount bo'lmaydi, shuning uchun `./dev-conf:/app/conf` asosdagi `./conf:/app/conf` ni almashtiradi. `ports` uchun kalit `{ip, target, published, protocol}` to'rtligi: shunga ko'ra bir xil port yozuvi ikki marta paydo bo'lmaydi.

### `!reset` va `!override`

Oddiy merge faqat qo'shadi yoki almashtiradi, olib tashlay olmaydi. Dev override'ga qo'yilgan `ports: ["127.0.0.1:3028:3000"]` ni CI uchun olib tashlamoqchi bo'lsangiz, `ports: []` hech narsa qilmaydi (bo'sh ro'yxat qo'shiladigan narsa bermaydi). Buning uchun maxsus YAML teglari bor. `!reset` qiymatni tur bo'yicha default'ga qaytaradi: `ports: !reset []`, `FOO: !reset null`. `!override` esa standart merge'ni chetlab, qiymatni to'liq almashtiradi: `ports: !override ["8080:3000"]` oldingi hamma portni o'chirib faqat shuni qoldiradi.

### Profiles

`profiles: [tools]` bilan belgilangan servis oddiy `up` da ishga tushmaydi. Profil yoqiladi `--profile tools` bilan yoki `COMPOSE_PROFILES=tools` o'zgaruvchisi bilan (vergul bilan ko'p profil, hammasi uchun `--profile "*"`). Profili yo'q servislar har doim faol. Qoida: ilovaning asosiy servislariga profil qo'yilmaydi. Ikkinchi qoida: servisni buyruq satrida nomi bilan chaqirsangiz (`docker compose run psql` yoki `up psql`) uning profili avtomatik yoqiladi va `depends_on` dagi servislar ham ishga tushadi. Bir martalik asboblar (psql, migratsiya, seed) shu usulda ishlatiladi.

### Watch

Bind mount (`./src:/app/src`) dev'da kodni konteynerga ulashning eng oddiy usuli, lekin uning kamchiliklari bor: butun daraxt ulashiladi (`node_modules` ham, host va konteyner platformasi har xil bo'lsa native paketlar buziladi), ba'zi konfiguratsiyalarda ko'p kichik fayldan iborat daraxt yuqori I/O yukini beradi. `develop.watch` boshqa yo'l: Compose fayl o'zgarishini kuzatadi va qoidaga ko'ra konteynerni yangilaydi:

| `action` | Nima qiladi | Qachon |
|---|---|---|
| `sync` | o'zgargan faylni konteynerga nusxalaydi | hot reload bor ilova (Vite, `node --watch`), statik fayllar |
| `sync+restart` | nusxalaydi va konteynerni qayta ishga tushiradi | konfiguratsiya fayllari, jarayon o'zgarishni faqat ishga tushganda o'qiydi |
| `rebuild` | image'ni BuildKit bilan qayta yig'adi va konteynerni almashtiradi | `package.json`, Dockerfile, kompilyatsiya talab qiladigan kod |

Har qoidada `path` (loyiha katalogiga nisbatan), `target` (konteyner yo'li) va `ignore` (shu `path` ga nisbatan naqshlar) bor. Fayl yo'llari kuzatuvda rekursiv, glob naqshlari qo'llanmaydi, `.dockerignore` va `.git` hisobga olinadi. Watch faqat `build` bilan yig'iladigan servislarda ishlaydi (tayyor `image` uchun emas) va image'da `stat`, `mkdir`, `rmdir` bo'lishi hamda konteyner `USER` i target yo'liga yozishi kerak: shuning uchun Dockerfile'da `COPY --chown=node:node`.

## Chuqurroq: yo'llar, interpolatsiya va tekshiruv

**Nisbiy yo'llar.** Bir nechta fayl birlashtirilganda hamma nisbiy yo'l (build context, `env_file`, bind mount) **birinchi** faylning katalogiga nisbatan hisoblanadi, override joylashgan katalogga emas. Monorepoda fayllar turli kataloglarda bo'lsa, bu chalkashtiradi: shunday holatda top-level `include` elementi ishlatiladi (har bir kiritilgan fayl o'z katalogiga nisbatan o'qiladi).

**Natijani ko'rish.** Qanday qoida qo'llanganini taxmin qilmang: `docker compose config` birlashtirilgan va normalizatsiya qilingan modelni chiqaradi, `--format json | jq` bilan kerakli qismni olish oson. `config --services` hozir qaysi servislar faol ekanini beradi (profil yoqilmagan servis ro'yxatga tushmaydi).

**Interpolatsiya.** Fayl ichida `${DB_PORT:-5432}` kabi o'zgaruvchilar ishlatiladi: muhit o'zgaruvchisi bo'lsa shu, bo'lmasa `:-` dan keyingi default. Ikki developer mashinasida 5432 port band bo'lsa, `DB_PORT=5433` yetadi, fayl o'zgarmaydi (29-darsda `.env` bilan).

**Profil va bog'liqlik.** Servis profilsiz boshqa servisga bog'liq bo'lib, o'sha servis profili yoqilmagan bo'lsa, Compose uni topa olmaydi. Real Compose v5.7 shunday xabar berdi: `service "api" depends on undefined service "tool": invalid compose project`. Bunday bog'liqlikni faqat bir xil profil ichida yoki profilsiz servislar orasida qo'ying.

**Watch va PID 1.** `sync+restart` konteynerni `docker restart` kabi qayta ishga tushiradi: avval SIGTERM, 10 soniyada chiqmasa SIGKILL. Node.js PID 1 bo'lsa SIGTERM'ni (o'zida handler bo'lmasa) kernel yetkazmaydi (Linux kursining 59-darsida PID 1 va signal qoidasi, bu kursda 22-dars), natijada har restart 10 soniya kutadi. Yechim: servisda `init: true` (Docker'ning tini'si PID 1 bo'ladi va signalni uzatadi) yoki ilovada `process.on("SIGTERM", ...)` handler. Pastda o'lchangan.

## Misol: bitta stek, uch xil muhit

Loyiha tarkibi: asos `compose.yaml` (build, `db` healthcheck bilan, `cache`, profilli `psql` va `redis-cli`), dev uchun `compose.override.yaml` va CI uchun `compose.ci.yaml`. Asos fayl:

```yaml
name: l28
services:
  ingest-api:
    build: .
    image: l28-ingest-api
    environment:
      LOG_LEVEL: info
      DATABASE_URL: postgres://postgres:dev@db:5432/app
    depends_on:
      db:
        condition: service_healthy
  db:
    image: postgres:18-alpine
    environment:
      POSTGRES_PASSWORD: dev
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      start_period: 20s
      start_interval: 1s
  psql:
    image: postgres:18-alpine
    profiles: [tools]
    entrypoint: ["psql", "postgres://postgres:dev@db:5432/postgres"]
    depends_on:
      db:
        condition: service_healthy
  redis-cli:
    image: redis:7-alpine
    profiles: [debug]
    command: ["redis-cli", "-h", "cache", "ping"]
  cache:
    image: redis:7-alpine
```

Dev override va CI override:

```yaml
# compose.override.yaml
services:
  ingest-api:
    ports:
      - "127.0.0.1:3028:3000"
    environment:
      LOG_LEVEL: debug
      PRETTY_LOGS: "1"
    command: ["node", "src/server.js"]
    init: true
    develop:
      watch:
        - action: sync
          path: ./src
          target: /app/src
          ignore:
            - config.txt
        - action: sync+restart
          path: ./src/config.txt
          target: /app/src/config.txt
        - action: rebuild
          path: package.json
  db:
    ports:
      - "127.0.0.1:${DB_PORT:-5432}:5432"
```

```yaml
# compose.ci.yaml
services:
  ingest-api:
    environment:
      LOG_LEVEL: warn
    ports: !reset []
  db:
    ports: !reset []
```

Endi `ingest-api` ning birlashtirilgan holati (`jq` bilan faqat kerakli maydonlar) har bir kombinatsiyada va `!override` bilan:

```bash
J='.services["ingest-api"] | {env: .environment.LOG_LEVEL, ports: [.ports[]? | "\(.host_ip):\(.published)->\(.target)"], command}'
docker compose -f compose.yaml config --format json | jq -c "$J"
docker compose config --format json | jq -c "$J"
docker compose -f compose.yaml -f compose.override.yaml -f compose.ci.yaml config --format json | jq -c "$J"
```

```text
{"env":"info","ports":[],"command":null}
{"env":"debug","ports":["127.0.0.1:3028->3000"],"command":["node","src/server.js"]}
{"env":"warn","ports":[],"command":["node","src/server.js"]}
```

Birinchi qatorda faqat asos: `LOG_LEVEL` `info`, port yo'q. Ikkinchisida (bayroqsiz, override avtomatik) `debug`, port ochiq, `command` o'rnatilgan. Uchinchisida CI qatlami `warn` qo'ydi va `!reset []` portni olib tashladi (`command` dev override'dan qoldi, chunki uni CI o'zgartirmaydi). `PRETTY_LOGS` ham qoldi: mapping kalit bo'yicha birlashadi. `!override` ni sinash uchun alohida fayl: `ports: !override ["8080:3000"]` natijada `["null:8080->3000"]` (host IP berilmagan), dev portining o'rnini bosdi. Profillar:

```bash
docker compose config --services | sort | tr '\n' ' '; echo
docker compose --profile tools config --services | sort | tr '\n' ' '; echo
docker compose --profile "*" config --services | sort | tr '\n' ' '; echo
docker compose up -d --build
docker compose run --rm psql -tc "select 1 as ok"
docker compose ps -a --format 'table {{.Service}}\t{{.Status}}'
```

```text
cache db ingest-api 
cache db ingest-api psql 
cache db ingest-api psql redis-cli 
  1

SERVICE      STATUS
cache        Up 3 seconds
db           Up 3 seconds (healthy)
ingest-api   Up Less than a second
```

`--profile` bo'lmasa `psql` va `redis-cli` ro'yxatda yo'q. `docker compose run --rm psql` esa `--profile` siz ishlab, `1` natijasini berdi: `psql` servisi nomi bilan chaqirilgani uchun profili avtomatik yoqildi va `db` `depends_on` orqali ishga tushgan edi. `--rm` tufayli bir martalik konteyner o'chdi va `ps -a` da qolmadi.

### Watch real chiqishi

`docker compose up -d --build` dan keyin alohida terminalda `docker compose watch` ishga tushirildi, so'ng fayllar o'zgartirildi. `greeting.txt` ni `sync` qoidasi nusxaladi (server har so'rovda faylni qayta o'qiydi), `config.txt` ni esa `sync+restart` qoidasi: nusxalab konteynerni qayta ishga tushirdi.

```bash
curl -s localhost:3028
echo "salom v2" > src/greeting.txt; sleep 3; curl -s localhost:3028
echo "cfg2" > src/config.txt; sleep 14; curl -s localhost:3028
```

```text
{"greeting":"salom v1","config":"cfg1","log":"debug"}
{"greeting":"salom v2","config":"cfg1","log":"debug"}
{"greeting":"salom v2","config":"cfg2","log":"debug"}
```

`docker compose watch` chiqishida `Watch enabled`, har o'zgarishdan keyin `Syncing service "ingest-api" after 1 changes were detected` va `config.txt` dan keyin `Container l28-ingest-api-1 Restarting` qatorlari ko'rindi. `package.json` o'zgarganda (`rebuild`) image qayta yig'ildi (`service(s) ["ingest-api"] successfully built`) va konteyner `Recreate` qilindi.

Restart vaqti o'lchandi (config fayl yoziladi, log'da yangi `start pid` qatori chiqguncha): `init` siz **11.3 soniya**, `init: true` bilan **1.7 soniya**. Farq Docker'ning 10 soniyalik stop timeout'i: Node.js PID 1 bo'lganda SIGTERM'ni qayta ishlamaydi va Docker SIGKILL'ga o'tadi. `init: true` bilan SIGTERM Node'ga yetadi. Restart va signal xulqini `ops.docker.Engine` modeli ko'rsatadi (30-dars). Hozir laboratoriyada merge va profil mantig'ini sinaymiz. Modelning farqi: `!reset` va `!override` teglarini e'tiborsiz qoldiradi.

```ops run
const base = `name: l28
services:
  ingest-api:
    build: .
    environment:
      LOG_LEVEL: info
      DATABASE_URL: postgres://postgres:dev@db:5432/app
    depends_on:
      db: { condition: service_healthy }
  db:
    image: postgres:18-alpine
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      start_period: 20s
      start_interval: 1s
`;
const dev = `services:
  ingest-api:
    ports: ["127.0.0.1:3028:3000"]
    environment:
      LOG_LEVEL: debug
      PRETTY_LOGS: "1"
    command: ["node", "src/server.js"]
  db:
    ports: ["127.0.0.1:5432:5432"]
`;
const ci = `services:
  ingest-api:
    environment: { LOG_LEVEL: warn }
    ports: !reset []
  db:
    ports: !reset []
`;
const show = (label: string, files: string[]) => {
  const s = ops.compose.load(files).services["ingest-api"] as any;
  const ports = (s.ports ?? []).map((p: any) => `${p.host_ip}:${p.published}->${p.target}`);
  console.log(label.padEnd(18), JSON.stringify({ LOG_LEVEL: s.environment.LOG_LEVEL, ports, command: s.command ?? null }));
};
show("base", [base]);
show("base + dev", [base, dev]);
show("base + dev + ci", [base, dev, ci]);
```

```text
base               {"LOG_LEVEL":"info","ports":[],"command":null}
base + dev         {"LOG_LEVEL":"debug","ports":["127.0.0.1:3028->3000"],"command":["node","src/server.js"]}
base + dev + ci    {"LOG_LEVEL":"warn","ports":["127.0.0.1:3028->3000"],"command":["node","src/server.js"]}
```

Birinchi ikki qator real `docker compose config` bilan bir xil. Uchinchi qatorda farq ko'rinadi: modelda `!reset []` ishlamadi va dev porti qoldi (`127.0.0.1:3028->3000`), real Compose esa `"ports":[]` berdi. Model YAML tegini o'qimaydi, shuning uchun `!reset` va `!override` bilan yozilgan override'ni tekshirish uchun faqat real `docker compose config` ga ishoning. Endi profillar:

```ops run
const y = `name: l28
services:
  db:
    image: postgres:18-alpine
  psql:
    image: postgres:18-alpine
    profiles: [tools]
    depends_on: [db]
  redis-cli:
    image: redis:7-alpine
    profiles: [debug]
  cache:
    image: redis:7-alpine
`;
const started = (o: any) => { const p = ops.compose.load(y).up(o); return Object.keys(p.services).filter((s) => p.state(s)).join(", "); };
console.log("profil yo'q   :", started({}));
console.log("tools         :", started({ profiles: ["tools"] }));
console.log("tools + debug :", started({ profiles: ["tools", "debug"] }));
console.log("run psql      :", started({ services: ["psql"] }));
```

```text
profil yo'q   : db, cache
tools         : db, psql, cache
tools + debug : db, psql, redis-cli, cache
run psql      : db, psql
```

Model real xulqni takrorlaydi: profilsiz faqat `db` va `cache`; `tools` bilan `psql` qo'shiladi; `run psql` kabi nomi bilan chaqirilsa `psql` va uning bog'liqligi `db`, `cache` esa ishga tushmaydi.

### Mashq: merge qoidalari

Merge qoidalarini o'zingiz yozing: `image` va `command` almashadi, `environment` kalit bo'yicha, `ports` qo'shiladi, `volumes` konteyner yo'li bo'yicha birlashadi. Starter oddiy `{ ...base, ...over }` qiladi.

```ops run
type Svc = { image?: string; command?: string[]; environment?: Record<string, string>; ports?: string[]; volumes?: string[] };

// Compose merge qoidalari (docker compose -f compose.yaml -f compose.override.yaml):
// - image, command: override qiymati almashtiradi
// - environment: kalit bo'yicha birlashadi, override ustun
// - ports: ikkala ro'yxat ketma-ket qo'shiladi (aynan bir xil yozuv bir marta qoladi)
// - volumes: konteynerdagi yo'l (target) bo'yicha birlashadi, override ustun
function mergeService(base: Svc, over: Svc): Svc {
  // TODO
  return { ...base, ...over };
}

const base: Svc = { image: "ingest-api", command: ["node", "dist/server.js"], environment: { LOG_LEVEL: "info", TZ: "UTC" }, ports: ["3000:3000"], volumes: ["pgdata:/data", "./conf:/app/conf"] };
const dev: Svc = { command: ["node", "--watch", "src/server.js"], environment: { LOG_LEVEL: "debug" }, ports: ["9229:9229"], volumes: ["./src:/app/src", "./dev-conf:/app/conf"] };
console.log(JSON.stringify(mergeService(base, dev)));
```

```ops test
check("command almashtiriladi, qo'shilmaydi", () => mergeService({ command: ["a", "b"] }, { command: ["c"] }).command!.join(" ") === "c");
check("environment kalit bo'yicha birlashadi, override ustun", () => {
  const e = mergeService({ environment: { A: "1", B: "2" } }, { environment: { B: "x", C: "3" } }).environment!;
  return e.A === "1" && e.B === "x" && e.C === "3";
});
check("ports qo'shiladi, bir xil yozuv bir marta", () => mergeService({ ports: ["80:80", "443:443"] }, { ports: ["443:443", "9229:9229"] }).ports!.join() === "80:80,443:443,9229:9229");
check("volumes konteyner yo'li bo'yicha almashadi", () => mergeService({ volumes: ["pgdata:/data", "./a:/app"] }, { volumes: ["./b:/app"] }).volumes!.join() === "pgdata:/data,./b:/app");
check("override bo'sh bo'lsa base o'zgarmaydi va mutatsiya yo'q", () => {
  const b: Svc = { image: "x", environment: { A: "1" }, ports: ["1:1"] };
  const snap = JSON.stringify(b);
  const m = mergeService(b, {});
  return JSON.stringify(m) === snap && JSON.stringify(b) === snap;
});
check("ops.compose modeli bilan bir xil natija", () => {
  const y = (s: Svc) => "services:\n  api:\n    image: x\n" + (s.command ? `    command: ${JSON.stringify(s.command)}\n` : "") +
    (s.environment ? "    environment:\n" + Object.entries(s.environment).map(([k, v]) => `      ${k}: "${v}"\n`).join("") : "") +
    (s.ports ? `    ports: ${JSON.stringify(s.ports)}\n` : "") + (s.volumes ? `    volumes: ${JSON.stringify(s.volumes)}\n` : "");
  const a: Svc = { command: ["node", "a.js"], environment: { K: "1", L: "2" }, ports: ["8080:3000", "5432:5432"], volumes: ["./x:/code", "data:/var/lib/data"] };
  const b: Svc = { command: ["node", "--watch", "b.js"], environment: { L: "9", M: "3" }, ports: ["5432:5432", "9229:9229"], volumes: ["./y:/code", "./z:/tmp/z"] };
  const m = ops.compose.load([y(a), y(b)]).services.api as any;
  const mine = mergeService(a, b);
  const ports = (m.ports as any[]).map((p) => `${p.published}:${p.target}`).sort().join();
  const vols = (m.volumes as any[]).map((v) => `${v.source}:${v.target}`).sort().join();
  return JSON.stringify(mine.command) === JSON.stringify(m.command) && JSON.stringify(mine.environment) === JSON.stringify(m.environment) &&
    mine.ports!.slice().sort().join() === ports && mine.volumes!.slice().sort().join() === vols;
});
```

## Qachon qo'llamaslik kerak

- **Override ichida asosiy mantiqni yashirmang.** Override faqat farqlarni tutsin. Servis asosiy faylda `image` bilan, override'da `build` bilan tuzilsa, kim nimani ko'rishini bilmay qolasiz. Har safar `docker compose config` bilan natijani tekshiring.
- **Override'ga production sirlarini qo'ymang.** `compose.override.yaml` dev uchun va git'ga tushadi. Haqiqiy parol va kalitlar `.env` yoki secret manager orqali (29-dars, 37-dars).
- **Profil bilan majburiy servisni yashirmang.** Ilova ishlashi uchun kerak servisga (baza, navbat) profil qo'ymang: `up` uni ishga tushirmaydi va chalkash xato olasiz. Profil faqat ixtiyoriy asboblar (psql, debug UI, seed) uchun.
- **`watch` hamma narsaga mos emas.** U faqat `build` bilan yig'iladigan servisda ishlaydi. Tayyor image uchun (`postgres`) hech narsa qilmaydi. Ko'p fayl o'zgarsa va `rebuild` har safar uzoq bo'lsa, Dockerfile tartibini optimallashtiring (build cache, 18-dars) yoki ilovani bind mount bilan ishlating.
- **Bind mount bilan `watch`ni aralashtirmang** bir xil yo'l uchun: ikkalasi bitta faylni yozsa, kutilmagan natija bo'ladi. Bitta usulni tanlang.
- **`init: true` ilova handler yozishning o'rnini bosmaydi.** U signalni uzatadi, lekin ilova graceful shutdown (ulanishlarni yopish, navbatni tugatish) qilishi uchun SIGTERM handler kerak (55-dars).

## Production'da

Lokal muhit va CI doirasida:

- CI'da `docker compose -f compose.yaml -f compose.ci.yaml config -q` ni birinchi qadam qiling: sintaksis va merge xatolari ishga tushishdan oldin chiqadi. Uzoq muddatli xatolarni oldini olish uchun `docker compose config > resolved.yaml` ni artifact sifatida saqlang (31-dars): "bu run qaysi konfiguratsiya bilan bo'ldi" degan savolga javob.
- Muhit o'zgaruvchisini (`DB_PORT`, `COMPOSE_PROFILES`, `COMPOSE_FILE`) `.env` yoki CI job sozlamasida bering; skriptlarda `-f` ni qat'iy yozish yaxshiroq, chunki `COMPOSE_FILE` o'zgaruvchisi boshqa joyda o'rnatilgan bo'lishi mumkin.
- Watch rejimida restart sekin bo'lsa, birinchi navbatda `docker compose logs` va `docker stats` ni emas, signal yetib kelishini tekshiring: `init: true` yoki handler. Shu bilan bir qatorda `stop_grace_period` ni lokal muhitda qisqartirish mumkin.
- Dev stekda yangi jamoadosh uchun bitta buyruq: `docker compose up -d --build` va `docker compose --profile tools run --rm psql`. README shu ikkitadan oshmasin.
- Bir mashinada ikkita checkout bo'lsa, `name:` yoki `-p` bilan loyihalarni ajrating (26-dars), aks holda ular bir-birining konteynerini qayta yaratadi.

## Xulosa

- `compose.yaml` hamma muhitga umumiy; `compose.override.yaml` bayroqsiz `up` da avtomatik qo'shiladi, `-f` berilsa avtomatik qidiruv o'chadi va faqat ko'rsatilgan fayllar olinadi.
- Merge: scalar almashadi, `environment` kalit bo'yicha birlashadi, `ports` va boshqa ro'yxatlar qo'shiladi (unikal kalit bo'yicha), `command` to'liq almashadi. Olib tashlash uchun `!reset`, to'liq almashtirish uchun `!override`. Natijani `docker compose config` bilan tekshiring.
- `profiles` ixtiyoriy servislarni (psql, debug asboblari) asosiy steklardan ajratadi; nomi bilan chaqirilgan servisning profili avtomatik yoqiladi.
- `develop.watch` uch xil: `sync` (hot reload), `sync+restart` (konfiguratsiya), `rebuild` (bog'liqliklar). `COPY --chown` va image'da `stat`, `mkdir`, `rmdir` kerak.
- Node.js PID 1 bo'lsa restart 10 soniya kutadi (o'lchandi: 11.3 s); `init: true` bilan 1.7 s.
