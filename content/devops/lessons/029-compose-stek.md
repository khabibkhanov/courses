---
n: 29
slug: compose-stek
title: "Node.js, PostgreSQL va Redis steki konteynerda"
summary: "To'liq lokal stek bitta faylda: `ingest-api` (HTTP, navbatga yozadi), `worker` (navbatdan o'qib PostgreSQL'ga yozadi), bir martalik `migrate`, PostgreSQL va Redis. 12-factor konfiguratsiya: `.env`, `${VAR:?xabar}` bilan majburiy sirlar, `${VAR:-default}`, YAML anchor (`x-app`). Healthcheck va `depends_on` zanjiri, ichki tarmoq (`backend`) va `127.0.0.1` bilan chiqarilgan yagona port, `init`, `stop_grace_period`, `restart` policy va `migrate` uchun `restart: \"no\"`. Real `docker compose` ishga tushirish vaqt chizig'i, navbat ajratgichi (worker to'xtaganda xabarlar yo'qolmaydi) va Redis'da persistence yo'qligi; laboratoriyada start tartibi va restart modeli, mashqda Compose interpolatsiyasi."
duration: 55
sources:
  - id: compose-spec
    note: "Fayl tuzilishi: `x-` kengaytmalar, YAML anchor, `networks`, `volumes`, interpolatsiya (`${VAR:-d}`, `${VAR:?err}`, `$$`)"
  - id: postgres-image
    note: "`POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `*_FILE` variantlari, ma'lumot katalogi va volume (PostgreSQL 18 uchun `/var/lib/postgresql`)"
  - id: twelve-factor
    note: "III. Config: konfiguratsiya muhit o'zgaruvchilarida; IV. Backing services: baza va navbat ulanadigan resurs; IX. Disposability"
quiz:
  - q: "`docker compose up` quyidagi xato bilan to'xtadi: `required variable POSTGRES_PASSWORD is missing a value: POSTGRES_PASSWORD .env faylda bo'lishi shart`. Faylda qaysi yozuv bu natijani beradi va nega foydali?"
    options:
      - "`POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}`: o'rnatilmagan o'zgaruvchi xato beradi"
      - "`POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:?POSTGRES_PASSWORD .env faylda bo'lishi shart}`: o'rnatilmagan yoki bo'sh bo'lsa to'xtaydi, shunda baza bo'sh parol bilan jimgina ishga tushmaydi"
      - "`env_file: .env` yozuvi, chunki fayl topilmasa Compose to'xtaydi"
      - "`healthcheck` bo'limi parol yo'qligini aniqlaydi"
    answer: 1
    explain: "`${VAR:?xabar}` sintaksisi o'zgaruvchi o'rnatilmagan yoki bo'sh bo'lsa interpolatsiya paytida xato beradi va xabarni ko'rsatadi. Oddiy `${VAR}` esa jimgina bo'sh satr beradi: baza parolsiz yoki bo'sh parol bilan yaratiladi. Majburiy sirlar uchun `:?` ishlating."
  - q: "`.env` faylda `API_PORT=` (qiymatsiz) yozilgan. Faylda `\"127.0.0.1:${API_PORT:-3000}:3000\"` bor. Port qaysi qiymat bilan chiqariladi? Agar `${API_PORT-3000}` yozilganda-chi?"
    options:
      - "Ikkala holatda ham 3000"
      - "Ikkala holatda ham bo'sh: port tasodifiy tanlanadi"
      - "`:-` da 3000, `-` da ham 3000, chunki bo'sh satr ham o'rnatilmagan hisoblanadi"
      - "`:-` bilan 3000 (bo'sh qiymat ham default'ga tushadi), `-` bilan bo'sh satr, ya'ni yaroqsiz port yozuvi"
    answer: 3
    explain: "`:-` o'zgaruvchi o'rnatilmagan yoki bo'sh bo'lsa default beradi. Ikki nuqtasiz `-` faqat o'rnatilmagan bo'lsa default beradi, bo'sh qiymat saqlanadi. Port uchun odatda `:-` kerak: `.env.example` dan nusxalangan bo'sh qator xato bermasligi uchun."
  - q: "`docker compose stop worker` qilindi, `ingest-api` esa xabarlarni qabul qilishda davom etdi (`202`). `redis-cli llen telemetry` 3 ni ko'rsatdi, `worker` qayta ishga tushgach 0 ga tushdi va PostgreSQL'da hamma qator paydo bo'ldi. Bu nimani isbotlaydi va qaysi sharoitda xabarlar yo'qolardi?"
    options:
      - "Navbat API va worker'ni bir-biridan ajratadi: worker vaqtincha to'xtasa xabarlar Redis'da kutadi. Redis'ning o'zi qayta ishga tushsa (persistence o'chirilgan) navbat yo'qoladi"
      - "Navbat hech qachon xabar yo'qotmaydi, Redis qayta ishga tushsa ham"
      - "Xabarlar `ingest-api` xotirasida saqlandi va worker ulanganda yuborildi"
      - "`depends_on` worker to'xtaganda API'ni ham to'xtatadi, shuning uchun xabar qabul qilinmagan"
    answer: 0
    explain: "Navbat (Redis ro'yxati) ishlab chiqaruvchi va iste'molchini ajratadi (12-factor: backing service). Biroq `redis-server --save \"\" --appendonly no` bilan ma'lumot faqat xotirada: `docker compose restart cache` dan keyin `llen` 2 dan 0 ga tushdi. Navbat kafolati kerak bo'lsa persistence yoqiladi yoki boshqa broker ishlatiladi."
  - q: "`db` va `cache` servislarida `ports` yo'q, ular faqat `backend` tarmog'ida. Dasturchi host'dan `psql` bilan bazaga qanday ulanadi va host'dagi `(exec 3<>/dev/tcp/127.0.0.1/5432)` nima beradi?"
    options:
      - "Host'dan ulanib bo'lmaydi, baza faqat production'da ishlaydi"
      - "`Connection refused`: port chiqarilmagan. Baza ichiga `docker compose exec db psql -U telemetry` bilan kiriladi, boshqa konteyner esa `db:5432` bilan ulanadi"
      - "Ulanish ishlaydi, chunki Docker barcha portlarni host'ga avtomatik ochadi"
      - "Faqat `network_mode: host` bilan ishlaydi"
    answer: 1
    explain: "Chiqarilmagan port host'dan ko'rinmaydi: baza tarmoq ichida yashirin, xavfsizlik uchun foydali. Muhim: `Connection refused` real chiqishda ko'rindi. Kerak bo'lsa `compose.override.yaml` da `127.0.0.1:5432:5432` qo'shiladi (28-dars). `exec` esa mavjud konteynerda buyruq bajaradi."
  - q: "`migrate` servisi `restart: \"no\"` bilan e'lon qilingan, `worker` va `ingest-api` esa `restart: unless-stopped`. Agar `migrate` ga ham `unless-stopped` yozilsa nima bo'ladi?"
    options:
      - "Hech narsa: migratsiya bir marta tugagani uchun restart kerak emas"
      - "`unless-stopped` faqat xato bilan chiqqanda ishlaydi, 0 kodi bilan chiqsa qayta ishga tushmaydi"
      - "Compose xato beradi: bir martalik servisda restart ruxsat etilmagan"
      - "Docker `migrate` ni 0 kodi bilan chiqqandan keyin ham qayta ishga tushiraveradi: u tugamaydi, `service_completed_successfully` esa to'xtab turgan konteynerni kutadi"
    answer: 3
    explain: "`always` va `unless-stopped` konteyner qanday chiqsa ham (0 yoki xato) qayta ishga tushiradi, faqat qo'lda to'xtatilganda emas. `on-failure` esa faqat noldan farqli kodda. Bir martalik vazifa uchun `restart: \"no\"` (yoki `on-failure`) kerak. Qo'shtirnoq tavsiya etiladi: YAML 1.1 qoidalarida yalang'och `no` boolean bo'ladi (6-dars)."
  - q: "CI'da debug uchun `docker compose config` chiqishi job logiga yozildi. Qaysi xavf bor?"
    options:
      - "Hech qanday: `config` faqat sintaksisni tekshiradi"
      - "Interpolatsiya natijasi yoziladi: `DATABASE_URL` va `POSTGRES_PASSWORD` qiymatlari ochiq matnda log'ga tushadi"
      - "`config` konteynerlarni qayta ishga tushiradi"
      - "Log juda katta bo'ladi"
    answer: 1
    explain: "`docker compose config` o'zgaruvchilarni almashtirib to'liq modelni chop etadi, shu jumladan parollarni (real chiqishda `DATABASE_URL: postgres://telemetry:dev-only-change-me@db...`). Sirlarni CI'da maskalangan secret sifatida bering va `config` chiqishini logga yozmang yoki `-q` (faqat tekshiruv) ishlating."
  - q: "`worker` konteyneriga `SIGTERM` keldi. `docker compose stop worker` 0.4 soniyada tugadi va logda `worker: SIGTERM`, `worker: bye` bor edi. Agar kodda SIGTERM handler bo'lmasa va `init: true` yozilmagan bo'lsa nima kutish mumkin?"
    options:
      - "Xuddi shunday tez to'xtaydi: Node o'zi signalni tutadi"
      - "Compose to'xtatishni rad etadi"
      - "Docker `stop_grace_period` (default 10 soniya) kutib SIGKILL yuboradi: Node PID 1 bo'lsa SIGTERM'ni handler'siz tutmaydi va chiqish kodi 137 bo'ladi"
      - "Konteyner darhol 0 kodi bilan chiqadi"
    answer: 2
    explain: "PID 1 handler'siz signalni e'tiborsiz qoldiradi (14 va 22-darslar), shuning uchun Docker timeout'ni kutib SIGKILL (137) yuboradi. Bu stekda ikki himoya bor: `init: true` (tini signalni uzatadi) va ilovadagi `process.on(\"SIGTERM\")` handler'i, u joriy xabarni tugatib toza chiqadi. Jarayon uzoq ishlasa `stop_grace_period` (misolda 15 soniya) oshiriladi."
task:
  title: "Compose interpolatsiyasi"
  prompt: |
    `interpolate(text, env)` funksiyasini Compose qoidalari bo'yicha yozing (qoidalar `docker compose config` bilan tekshirilgan):

    - `$$` literal `$` ga aylanadi va undan keyingi nom almashtirilmaydi.
    - `$NAME` va `${NAME}` qiymatga aylanadi; o'rnatilmagan o'zgaruvchi bo'sh satr.
    - `${NAME:-d}`: o'rnatilmagan yoki bo'sh bo'lsa `d`. `${NAME-d}`: faqat o'rnatilmagan bo'lsa `d` (bo'sh qiymat saqlanadi).
    - `${NAME:+a}`: o'rnatilgan va bo'sh bo'lmasa `a`, aks holda bo'sh satr.
    - `${NAME:?xabar}`: o'rnatilmagan yoki bo'sh bo'lsa `required variable NAME is missing a value: xabar` xabari bilan `Error` tashlaydi.

    Ichma-ich (`${A:-${B}}`) ifodalarni qo'llab-quvvatlash shart emas. Starter faqat `$NAME` va `${NAME}` ni almashtiradi.
  lang: ts
  starter: |
    type Env = Record<string, string | undefined>;

    // Compose interpolatsiyasi (docker compose config bilan solishtirilgan):
    //   $$        -> literal $
    //   $NAME, ${NAME}   -> qiymat (o'rnatilmagan bo'lsa bo'sh satr)
    //   ${NAME:-d}  -> o'rnatilmagan YOKI bo'sh bo'lsa d
    //   ${NAME-d}   -> faqat o'rnatilmagan bo'lsa d (bo'sh satr qoladi)
    //   ${NAME:+a}  -> o'rnatilgan va bo'sh bo'lmasa a, aks holda bo'sh satr
    //   ${NAME:?xabar} -> o'rnatilmagan yoki bo'sh bo'lsa Error("required variable NAME is missing a value: xabar")
    function interpolate(text: string, env: Env): string {
      // TODO: faqat $NAME va ${NAME} ishlaydi, operatorlar va $$ yo'q
      return text.replace(/\$\{?([A-Za-z_][A-Za-z0-9_]*)\}?/g, (_m, name) => env[name] ?? "");
    }

    const env: Env = { POSTGRES_PASSWORD: "s3cr3t", API_PORT: "" };
    console.log(interpolate("postgres://telemetry:${POSTGRES_PASSWORD}@db:5432/${DB:-telemetry}", env));
    console.log(interpolate("127.0.0.1:${API_PORT:-3000}:3000", env));
  solution: |
    type Env = Record<string, string | undefined>;

    // Compose interpolatsiyasi (docker compose config bilan solishtirilgan):
    //   $$        -> literal $
    //   $NAME, ${NAME}   -> qiymat (o'rnatilmagan bo'lsa bo'sh satr)
    //   ${NAME:-d}  -> o'rnatilmagan YOKI bo'sh bo'lsa d
    //   ${NAME-d}   -> faqat o'rnatilmagan bo'lsa d (bo'sh satr qoladi)
    //   ${NAME:+a}  -> o'rnatilgan va bo'sh bo'lmasa a, aks holda bo'sh satr
    //   ${NAME:?xabar} -> o'rnatilmagan yoki bo'sh bo'lsa Error("required variable NAME is missing a value: xabar")
    function interpolate(text: string, env: Env): string {
      const re = /\$(?:(\$)|([A-Za-z_][A-Za-z0-9_]*)|\{([A-Za-z_][A-Za-z0-9_]*)(?:(:?[-?+])([^}]*))?\})/g;
      return text.replace(re, (m, esc, bare, name, op, arg) => {
        if (esc) return "$";
        if (bare) return env[bare] ?? "";
        const v = env[name];
        const empty = v === undefined || v === "";
        if (!op) return v ?? "";
        if (op === ":-") return empty ? arg : v!;
        if (op === "-") return v === undefined ? arg : v;
        if (op === ":+") return empty ? "" : arg;
        if (op === ":?") {
          if (empty) throw new Error(`required variable ${name} is missing a value: ${arg}`);
          return v!;
        }
        return m;
      });
    }

    const env: Env = { POSTGRES_PASSWORD: "s3cr3t", API_PORT: "" };
    console.log(interpolate("postgres://telemetry:${POSTGRES_PASSWORD}@db:5432/${DB:-telemetry}", env));
    console.log(interpolate("127.0.0.1:${API_PORT:-3000}:3000", env));
  solutionNotes: |
    - Bitta regex hamma shaklni ushlaydi: `$$` (birinchi guruh), yalang'och `$NAME` (ikkinchi) va `${NAME op arg}` (uchinchi-beshinchi). Alternativlar tartibi muhim: `$$` oldin tekshiriladi, shuning uchun `$$HOME` ning `HOME` qismi alohida almashtirilmaydi.
    - `:` bilan va `:`siz operatorlar farqi: `:-` bo'sh qiymatni ham "yo'q" deb hisoblaydi, `-` faqat o'rnatilmaganni. Port yoki parol uchun odatda `:-` va `:?` kerak.
    - `:?` xatosi interpolatsiya paytida chiqadi, ya'ni konteyner yaratilishidan oldin: jimgina bo'sh parol bilan baza yaratilishidan yaxshi.
    - Haqiqiy Compose `${A:-${B}}` ni ham qayta ishlaydi; bu yerda soddalashtirilgan.
  checklist:
    - "$$ literal dollar, undan keyingi nom almashtirilmaydi"
    - ":- bo'sh qiymatni ham default bilan almashtiradi, - faqat o'rnatilmaganni"
    - ":+ faqat qiymat bor bo'lsa almashtiruvchini beradi"
    - ":? o'rnatilmagan yoki bo'sh bo'lsa aniq xabar bilan xato beradi"
---

## Muammo

`ingest-api` GPS trekerlardan koordinata qabul qiladi, `worker` ularni navbatdan olib PostgreSQL'ga yozadi. Lokal ishlash uchun to'rt narsa kerak: PostgreSQL, Redis, API va worker, va ular to'g'ri tartibda ishga tushishi kerak (avval baza va navbat, keyin sxema migratsiyasi, keyin ilova). Dasturchilar buni to'rtta terminal oynasi va README'dagi o'nlab buyruq bilan qiladi. Kimdir migratsiyani unutadi, kimdir `.env` da parolni boshqacha yozadi, kimdir 5432-portni band qilib qo'ygan boshqa loyiha tufayli bazaga ulana olmaydi.

26-28-darslarda Compose'ning alohida qismlarini ko'rdik: servislar, tarmoq, volume, healthcheck, override va profil. Endi ularni bitta ishlaydigan stekka yig'amiz va shu jarayonda amaliy savollarni hal qilamiz: konfiguratsiyani va sirlarni qayerda saqlash, qaysi servis qaysi tarmoqda bo'lishi, qaysi portni tashqariga chiqarish, bir martalik migratsiya va uzoq ishlaydigan servislarga qanday restart policy berish, worker to'xtaganda xabarlar nima bo'ladi. Dashboard (Next.js) bu stekka xuddi shu usulda qo'shiladi, lekin build uzoq bo'lgani uchun bu yerda qoldirildi.

## Asosiy g'oya

### Stek tuzilishi

```mermaid
flowchart LR
  H["host 127.0.0.1:3029"] --> API["ingest-api"]
  subgraph B["network backend"]
    API -->|"LPUSH telemetry"| R[("cache: Redis")]
    W["worker"] -->|"BRPOP telemetry"| R
    W -->|"INSERT"| P[("db: PostgreSQL")]
    M["migrate (bir martalik)"] -->|"create table"| P
  end
  P --- V[("volume pgdata")]
```

`ingest-api` so'rovni qabul qilib uni Redis navbatiga qo'yadi va `202` qaytaradi. `worker` navbatdan xabarni olib bazaga yozadi. Bu 12-factor'ning "backing services" tamoyili: baza va navbat ilovaga ulanadigan resurs, ularning manzili konfiguratsiyada (`DATABASE_URL`, `REDIS_URL`). `migrate` bir martalik servis: sxemani yaratadi va chiqadi. `db` va `cache` hech qanday `ports` e'lon qilmaydi: ular faqat `backend` tarmog'idan ko'rinadi. Host'ga faqat API porti `127.0.0.1` ga bog'lab chiqariladi.

### Konfiguratsiya va sirlar

12-factor'ning III-tamoyili: konfiguratsiya muhit o'zgaruvchilarida, kodda emas. Compose'da uch xil narsa bor va ularni aralashtirmaslik muhim:

| Mexanizm | Nima uchun |
|---|---|
| `.env` fayl (loyiha katalogida) | `compose.yaml` ichidagi `${...}` ifodalarini to'ldiradi: fayl nusxasi uchun parametrlar |
| `environment:` | konteynerga beriladigan o'zgaruvchilar (qiymat `${...}` orqali `.env` dan kelishi mumkin) |
| `env_file:` | konteyner uchun o'zgaruvchilar fayli (interpolatsiya fayli emas) |

Qiymat bir nechta manbada bo'lsa ustuvorlik: `docker compose run -e`, keyin `environment`/`env_file` ichida shell yoki `.env` dan interpolatsiya qilingan qiymat, keyin faylda to'g'ridan-to'g'ri yozilgan `environment`, keyin `env_file`, oxirida image'dagi `ENV`. `.env` faylni git'ga qo'ymang: repoga `.env.example` (kalitlar, qiymatsiz) kiritiladi.

Interpolatsiya sintaksisi: `${VAR}`, `${VAR:-default}` (o'rnatilmagan yoki bo'sh bo'lsa default), `${VAR-default}` (faqat o'rnatilmagan bo'lsa), `${VAR:+alt}`, `${VAR:?xabar}` (majburiy: bo'lmasa xato) va `$$` (literal `$`). Majburiy sirlar uchun `:?` ishlatiladi: shunda parol unutilsa Compose hech narsa yaratmasdan to'xtaydi.

### Yagona stek fayli

Takrorlanishni kamaytirish uchun `x-app` kengaytma bloki va YAML anchor ishlatiladi (`&app` e'lon, `<<: *app` ishlatish). Uchta Node.js servisi (`ingest-api`, `worker`, `migrate`) bir xil image'dan va umumiy muhit o'zgaruvchilari bilan, faqat `command` bilan farqlanadi. Spetsifikatsiya `x-` bilan boshlanadigan yuqori daraja kalitlarni e'tiborsiz qoldiradi, shuning uchun ular erkin shablon sifatida ishlatiladi.

```yaml
name: l29

x-app: &app
  image: l29-telemetry
  build: ./app
  init: true
  restart: unless-stopped
  environment: &app-env
    DATABASE_URL: postgres://telemetry:${POSTGRES_PASSWORD:?POSTGRES_PASSWORD .env faylda bo'lishi shart}@db:5432/telemetry
    REDIS_URL: redis://cache:6379
  networks: [backend]

services:
  ingest-api:
    <<: *app
    environment:
      <<: *app-env
      PORT: "3000"
    ports:
      - "127.0.0.1:${API_PORT:-3000}:3000"
    healthcheck:
      test: ["CMD", "node", "-e", "fetch('http://127.0.0.1:3000/health').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"]
      interval: 10s
      start_period: 10s
      start_interval: 1s
    depends_on:
      db: { condition: service_healthy }
      cache: { condition: service_healthy }
      migrate: { condition: service_completed_successfully }
  worker:
    <<: *app
    command: ["node", "worker.js"]
    stop_grace_period: 15s
    depends_on:
      db: { condition: service_healthy }
      cache: { condition: service_healthy }
      migrate: { condition: service_completed_successfully }
  migrate:
    <<: *app
    restart: "no"
    command: ["node", "migrate.js"]
    depends_on:
      db: { condition: service_healthy }
  db:
    image: postgres:18-alpine
    restart: unless-stopped
    environment:
      POSTGRES_USER: telemetry
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:?POSTGRES_PASSWORD .env faylda bo'lishi shart}
      POSTGRES_DB: telemetry
    volumes:
      - pgdata:/var/lib/postgresql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U $${POSTGRES_USER} -d $${POSTGRES_DB}"]
      interval: 10s
      start_period: 20s
      start_interval: 1s
    networks: [backend]
  cache:
    image: redis:7-alpine
    restart: unless-stopped
    command: ["redis-server", "--save", "", "--appendonly", "no"]
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      start_period: 10s
      start_interval: 1s
    networks: [backend]

networks:
  backend:

volumes:
  pgdata:
```

`.env` fayl (git'ga tushmaydi): `POSTGRES_PASSWORD=dev-only-change-me` va `API_PORT=3029` (3000 band bo'lgani uchun). `ingest-api` Dockerfile'i 22-darsdagi qoidalarga amal qiladi: `npm ci --omit=dev`, `COPY --chown=node:node`, `USER node`. Bu Dockerfile oldin `package*.json` ni, keyin kodni nusxalaydi, shuning uchun kod o'zgarganda bog'liqliklar qatlami keshdan keladi (18-dars).

## Chuqurroq: tanlovlar va ularning narxi

**Tarmoq.** `backend` tarmog'ida hamma servis bor, lekin faqat `ingest-api` ning porti host'ga chiqariladi. Ko'proq izolyatsiya kerak bo'lsa (26-dars) `ingest-api` ni ikkita tarmoqqa (`frontend` va `backend`) qo'yish mumkin: kelajakdagi `dashboard` faqat `frontend` da bo'ladi va bazani ko'rmaydi.

**Healthcheck va zanjir.** `db` va `cache` healthy bo'lgach `migrate` ishga tushadi, u 0 bilan tugagach `ingest-api` va `worker` start bo'ladi (27-dars). Healthcheck'larda `start_period` + `start_interval: 1s` ishlatilgan: lokal muhitda kutish sekundlarga tushadi. `$$` belgisi muhim: `$${POSTGRES_USER}` Compose uni fayl yuklanayotganda o'zi almashtirmasligi va qiymatni konteyner ichidagi shell o'qishi uchun.

**Restart policy.** `restart: unless-stopped` konteyner qanday chiqsa ham (0 yoki xato) uni qayta ishga tushiradi, faqat siz qo'lda `stop` qilganingizda emas (14-dars; bir xil exponential backoff, 100 ms dan 1 daqiqagacha). Uzoq ishlaydigan servislar uchun to'g'ri. Bir martalik `migrate` uchun xavfli: `restart: "no"` bo'lmasa u 0 bilan tugagach ham qayta ishga tushib, abadiy aylanadi. Qo'shtirnoq tavsiya etiladi: YAML 1.1 qoidalarida yalang'och `no` boolean `false` (6-dars). Compose buni o'zi to'g'rilaydi (yalang'och `restart: no` uchun `docker compose config` `restart: "no"` ni chiqardi), lekin boshqa YAML asboblari to'g'rilamasligi mumkin.

**Graceful shutdown.** `stop` SIGTERM yuboradi va `stop_grace_period` (default 10 soniya) kutadi, keyin SIGKILL. `worker` SIGTERM'ni tutadi: joriy xabarni tugatib tsiklni to'xtatadi, ulanishlarni yopadi va chiqadi. Qayta ishlash uzoq davom etishi mumkin bo'lgani uchun `stop_grace_period: 15s`. `init: true` Docker'ning tini'sini PID 1 qiladi: u signalni uzatadi va zombi jarayonlarni yig'adi (22-dars).

**Sirlar.** `.env` dagi parol konteyner muhitiga tushadi: `docker inspect` va `docker compose config` ularni ochiq matnda ko'rsatadi (pastda real chiqishda ko'ring). Lokal muhit uchun bu qabul qilinadi. Jamoa ichida boshqaruv kerak bo'lsa, top-level `secrets` va PostgreSQL image'ining `POSTGRES_PASSWORD_FILE` o'zgaruvchisi (parolni fayldan o'qiydi) ishlatiladi, production sirlari esa boshqa mexanizmlarda (37 va 115-darslar).

**Persistence.** PostgreSQL ma'lumoti named volume'da (`pgdata`). PostgreSQL 18 image'ida volume `/var/lib/postgresql` ga ulanadi (versiya katalogi shu ichida yaratiladi). Redis esa `--save "" --appendonly no` bilan ishga tushirilgan: navbat faqat xotirada va Redis qayta ishga tushsa yo'qoladi. Lokal stek uchun bu soddalik, lekin xabarlarni yo'qotmaslik kerak bo'lsa persistence yoqiladi.

## Misol: stekni ishga tushirish

Avval majburiy parol tekshiruvi: `.env` faylsiz `docker compose config` ishga tushirildi.

```bash
mv .env .env.bak
docker compose config
mv .env.bak .env
```

```text
error while interpolating services.db.environment.POSTGRES_PASSWORD: required variable POSTGRES_PASSWORD is missing a value: POSTGRES_PASSWORD .env faylda bo'lishi shart
error while interpolating services.ingest-api.environment.DATABASE_URL: required variable POSTGRES_PASSWORD is missing a value: POSTGRES_PASSWORD .env faylda bo'lishi shart
error while interpolating services.migrate.environment.DATABASE_URL: required variable POSTGRES_PASSWORD is missing a value: POSTGRES_PASSWORD .env faylda bo'lishi shart
```

Compose konteyner yaratmasdan, interpolatsiya bosqichida xato berdi. Endi `.env` joyida, stek ishga tushadi (`up --wait` hamma servis tayyor bo'lguncha kutadi; chiqishdagi har qatorga o'tgan soniyalar qo'yilgan, `Creating`, `Created` va takroriy `Waiting` qatorlari tushirib qoldirilgan):

```bash
docker compose up -d --wait
docker compose ps
```

```text
  0.9s  Container l29-cache-1 Started 
  1.1s  Container l29-db-1 Started 
  2.4s  Container l29-cache-1 Healthy 
  2.6s  Container l29-db-1 Healthy 
  2.8s  Container l29-migrate-1 Started 
  3.3s  Container l29-migrate-1 Exited 
  3.4s  Container l29-ingest-api-1 Started 
  3.5s  Container l29-worker-1 Started 
  5.1s  Container l29-ingest-api-1 Healthy 
SERVICE      STATUS                   PORTS
cache        Up 4 seconds (healthy)   6379/tcp
db           Up 4 seconds (healthy)   5432/tcp
ingest-api   Up 1 second (healthy)    127.0.0.1:3029->3000/tcp
worker       Up 1 second              
```

Zanjir ko'rinadi: `cache` va `db` healthy (2.4 va 2.6 soniya), `migrate` 2.8 da ishga tushib 3.3 da tugadi, shundan keyingina `ingest-api` va `worker` start bo'ldi. Hamma narsa 5 soniyada tayyor. `ingest-api` portni faqat `127.0.0.1` da chiqargan, `db` va `cache` portlari esa `->` siz: host'ga bog'lanmagan. Endi ishlatib ko'ramiz:

```bash
curl -s localhost:3029/health
for i in 1 2 3; do curl -s -X POST localhost:3029/telemetry -d "{\"device\":\"trk-$i\",\"lat\":41.3$i,\"lon\":69.2$i}"; done
docker compose exec db psql -U telemetry -tc "select device, lat, lon from positions order by id"
docker compose logs worker --no-log-prefix | tail -4
```

```text
{"db":"ok","redis":"pong"}
{"queued":0}
{"queued":1}
{"queued":0}
 trk-1  | 41.31 | 69.21
 trk-2  | 41.32 | 69.22
 trk-3  | 41.33 | 69.23

worker: started
worker: saved trk-1
worker: saved trk-2
worker: saved trk-3
```

`/health` ikkala bog'liqlikni tekshirdi. `queued` qiymati o'zgaruvchan: worker xabarni olishi bilan navbat uzunligi 0 ga qaytadi. Yo'lning to'liq zanjiri ishladi: HTTP, Redis, worker, PostgreSQL. Endi worker to'xtatilsa nima bo'ladi (xabarlar navbatda kutadi), keyin host'dan bazaga ulanish urinishi:

```bash
time docker compose stop worker
for i in 4 5 6; do curl -s -X POST localhost:3029/telemetry -d "{\"device\":\"trk-$i\",\"lat\":41.3$i,\"lon\":69.2$i}" >/dev/null; done
docker compose exec cache redis-cli llen telemetry
docker compose start worker; sleep 2
docker compose exec cache redis-cli llen telemetry
docker compose exec db psql -U telemetry -tc "select count(*) from positions"
(exec 3<>/dev/tcp/127.0.0.1/5432)
```

```text
 Container l29-worker-1 Stopped 
stop worker: 0.4s
3
0
     6

/bin/bash: connect: Connection refused
```

Worker SIGTERM bilan 0.4 soniyada toza to'xtadi (logda `worker: SIGTERM, joriy xabardan keyin chiqaman`, `worker: bye`, holat `Exited (0)`). API to'xtamagan holda uchta xabarni qabul qildi, ular navbatda (`3`) kutdi va worker qaytgach tugadi (`0`), bazada oltita qator. Host'dan 5432-portga ulanish `Connection refused`: baza tarmoq ichida yashirin. Va interpolatsiya natijasi:

```bash
docker compose config | grep -E "DATABASE_URL" | head -1
```

```text
      DATABASE_URL: postgres://telemetry:dev-only-change-me@db:5432/telemetry
```

Parol `config` chiqishida ochiq. Shuning uchun CI logiga bu chiqishni yozmang (`-q` bilan faqat tekshiring). Oxirgi tajriba: Redis'da persistence o'chiq. Worker to'xtatilib ikkita xabar qo'yildi (`llen` 2), `docker compose restart cache` dan keyin `llen` `0`: navbat yo'qoldi.

### Laboratoriya: start tartibi va restart

`ops.compose` stekning start tartibini va healthcheck zanjirini takrorlaydi. Model faqat tartibni va vaqtni ko'rsatadi: konteynerlar, Redis va PostgreSQL yo'q (`behavior` bilan qachon tayyor bo'lishi beriladi), restart policy hisobga olinmaydi, YAML anchor va `<<` esa qo'llab-quvvatlanadi.

```ops run
const yml = `name: l29
x-app: &app
  image: l29-telemetry
  restart: unless-stopped
  networks: [backend]
services:
  ingest-api:
    <<: *app
    ports: ["127.0.0.1:3029:3000"]
    healthcheck:
      test: ["CMD", "node", "healthcheck.js"]
      interval: 10s
      start_period: 10s
      start_interval: 1s
    depends_on:
      db: { condition: service_healthy }
      cache: { condition: service_healthy }
      migrate: { condition: service_completed_successfully }
  worker:
    <<: *app
    depends_on:
      db: { condition: service_healthy }
      cache: { condition: service_healthy }
      migrate: { condition: service_completed_successfully }
  migrate:
    <<: *app
    restart: "no"
    depends_on:
      db: { condition: service_healthy }
  db:
    image: postgres:18-alpine
    networks: [backend]
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U telemetry"]
      interval: 10s
      start_period: 20s
      start_interval: 1s
  cache:
    image: redis:7-alpine
    networks: [backend]
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      start_period: 10s
      start_interval: 1s
networks:
  backend:
`;
const p = ops.compose.load(yml);
console.log("start tartibi:", p.order().join(" > "));
p.up({ behavior: { db: { readyAfter: 1.5 }, cache: { readyAfter: 0.5 }, migrate: { exitAfter: 0.5 }, "ingest-api": { readyAfter: 0.5 } } });
const rows = p.lines.filter(([, l]) => /Started|Healthy|Exited/.test(l) && !l.startsWith("(")).map(([t, l]) => `[${t.toFixed(1).padStart(4)}s] ${l.trim()}`);
console.log([...new Set(rows)].join("\n"));
p.advance(10);
p.ps();
```

```text
start tartibi: db > cache > migrate > ingest-api > worker
[ 0.0s] Container l29-db-1  Started
[ 0.0s] Container l29-cache-1  Started
[ 1.0s] Container l29-cache-1  Healthy
[ 2.0s] Container l29-db-1  Healthy
[ 2.0s] Container l29-migrate-1  Started
[ 2.5s] Container l29-migrate-1  Exited
[ 2.5s] Container l29-ingest-api-1  Started
[ 2.5s] Container l29-worker-1  Started
NAME               IMAGE                SERVICE      STATUS                      PORTS
l29-db-1           postgres:18-alpine   db           Up 12 seconds (healthy)
l29-cache-1        redis:7-alpine       cache        Up 12 seconds (healthy)
l29-migrate-1      l29-telemetry        migrate      Exited (0) 10 seconds ago
l29-ingest-api-1   l29-telemetry        ingest-api   Up 10 seconds (healthy)     127.0.0.1:3029->3000/tcp
l29-worker-1       l29-telemetry        worker       Up 10 seconds
```

`order()` `depends_on` bo'yicha tartiblangan ro'yxat: `db`, `cache`, `migrate`, `ingest-api`, `worker`. Vaqt chizig'i real tajribaga mos (modelda 2.5 soniya, realda 3.5: farq konteyner yaratish va start xarajati). `ps` jadvalida `migrate` `Exited (0)`, qolganlari ishlayapti, `ingest-api` va `db` healthy. Restart policy'ni esa `ops.docker.Engine` modeli ko'rsatadi: `worker` har soniyada xato bilan chiqadi, `migrate` ham xuddi shunday, lekin `restart: "no"`.

```ops run
const e = new ops.docker.Engine();
e.run("l29-telemetry", { name: "worker", restart: "unless-stopped", init: true, command: ["node", "worker.js"], app: { exitAfter: 1, exitCode: 1 } });
e.run("l29-telemetry", { name: "migrate", restart: "no", command: ["node", "migrate.js"], app: { exitAfter: 1, exitCode: 1 } });
e.advance(20);
e.ps();
const w = e.inspect("worker");
console.log("worker restart soni:", w.RestartCount);
console.log("migrate:", e.inspect("migrate").State.Status, "exit", e.inspect("migrate").State.ExitCode);
```

```text
CONTAINER ID   IMAGE           COMMAND             CREATED          STATUS                      PORTS   NAMES
b0d0a5ed9fc7   l29-telemetry   "node migrate.js"   20 seconds ago   Exited (1) 19 seconds ago           migrate
37b6985fcf21   l29-telemetry   "node worker.js"    20 seconds ago   Up Less than a second               worker
worker restart soni: 7
migrate: exited exit 1
```

`restart: unless-stopped` bilan worker 20 soniyada ettita marta qayta ishga tushdi (har safar backoff 100 ms dan ikkilanib boradi, 10 soniyadan ko'p ishlagan konteynerda qayta 100 ms ga tushadi), `restart: "no"` bilan migrate bir marta chiqib `Exited (1)` holatida qoldi. Bu Engine modeli: real Docker'da ham xuddi shunday, lekin `ops.compose` modeli bu policy'ni e'tiborsiz qoldiradi, shuning uchun restart xulqini faqat `Engine` bilan ko'ring.

### Mashq: Compose interpolatsiyasi

Stekdagi `${POSTGRES_PASSWORD:?...}` va `${API_PORT:-3000}` ifodalari qanday ishlashini o'zingiz yozing. Qoidalar real `docker compose config` bilan tekshirilgan. Starter faqat `$NAME` va `${NAME}` ni almashtiradi.

```ops run
type Env = Record<string, string | undefined>;

// Compose interpolatsiyasi (docker compose config bilan solishtirilgan):
//   $$        -> literal $
//   $NAME, ${NAME}   -> qiymat (o'rnatilmagan bo'lsa bo'sh satr)
//   ${NAME:-d}  -> o'rnatilmagan YOKI bo'sh bo'lsa d
//   ${NAME-d}   -> faqat o'rnatilmagan bo'lsa d (bo'sh satr qoladi)
//   ${NAME:+a}  -> o'rnatilgan va bo'sh bo'lmasa a, aks holda bo'sh satr
//   ${NAME:?xabar} -> o'rnatilmagan yoki bo'sh bo'lsa Error("required variable NAME is missing a value: xabar")
function interpolate(text: string, env: Env): string {
  // TODO: faqat $NAME va ${NAME} ishlaydi, operatorlar va $$ yo'q
  return text.replace(/\$\{?([A-Za-z_][A-Za-z0-9_]*)\}?/g, (_m, name) => env[name] ?? "");
}

const env: Env = { POSTGRES_PASSWORD: "s3cr3t", API_PORT: "" };
console.log(interpolate("postgres://telemetry:${POSTGRES_PASSWORD}@db:5432/${DB:-telemetry}", env));
console.log(interpolate("127.0.0.1:${API_PORT:-3000}:3000", env));
```

```ops test
check("$NAME va ${NAME} qiymat bilan almashadi, o'rnatilmagani bo'sh", () => interpolate("a=$A b=${B} c=${C}", { A: "1", B: "2" }) === "a=1 b=2 c=");
check(":- o'rnatilmagan va bo'sh holatda default beradi", () => interpolate("${X:-d}|${Y:-d}|${Z:-d}", { Y: "", Z: "z" }) === "d|d|z");
check("- faqat o'rnatilmaganda default beradi (bo'sh satr qoladi)", () => interpolate("${X-d}|${Y-d}", { Y: "" }) === "d|");
check(":+ faqat qiymat bo'lganda almashtiruvchini beradi", () => interpolate("${E:+alt}|${F:+alt}|${G:+alt}", { E: "set", F: "" }) === "alt||");
check("$$ literal dollar bo'ladi va keyingi nom almashtirilmaydi", () => interpolate("$$HOME ${H:-a-b}x", { HOME: "/root" }) === "$HOME a-bx");
check(":? o'rnatilmagan yoki bo'sh bo'lsa xato beradi", () => {
  const err = (env: Env) => { try { interpolate("${PW:?parol kerak}", env); return ""; } catch (e) { return (e as Error).message; } };
  return err({}) === "required variable PW is missing a value: parol kerak" && err({ PW: "" }) !== "" && interpolate("${PW:?parol kerak}", { PW: "x" }) === "x";
});
check("connection string: parol va default port", () => interpolate("postgres://u:${PW}@db:${PORT:-5432}/${DB}", { PW: "s", DB: "app" }) === "postgres://u:s@db:5432/app");
```

## Qachon qo'llamaslik kerak

- **Compose stek production emas.** U bitta mashina uchun: baza konteyneri host disk'iga bog'langan, ko'p replikali rolling update, avtomatik masshtablash va node ishdan chiqqanda ko'chirish yo'q. Production uchun Kubernetes (43-darsdan) va boshqariladigan baza. Compose'dagi baza ko'pincha dev, CI va demo uchun.
- **Parol va sirlarni image yoki repoga qo'ymang.** `.env` git'da emas; image'ga `ENV POSTGRES_PASSWORD` yozmang: u `docker history` da ko'rinadi. Misoldagi `dev-only-change-me` qiymati faqat lokal.
- **Healthcheck'siz `depends_on` bu stekda yetarli emas.** Faqat `service_started` bilan `migrate` bazaga ulanib bo'lmaydigan paytda yiqiladi (27-dars).
- **Bitta fayl ichida hamma muhit.** Staging va production uchun `compose.yaml` ga shartli mantiq qo'shmang: override fayllar yoki alohida deploy mexanizmi (28 va 40-darslar).
- **Navbat kafolati kerak bo'lsa Redis ro'yxati kam.** Bu yerda xabar `BRPOP` bilan olinishi bilan navbatdan chiqadi: worker uni bazaga yozishdan oldin yiqilsa, xabar yo'qoladi. Ishonchli yetkazish kerak bo'lsa tasdiqlash (acknowledge) mexanizmli navbat tanlanadi (masalan Redis Streams yoki boshqa broker).
- **`restart: unless-stopped` xatoni yashirishi mumkin.** Worker har soniyada yiqilsa ham konteyner "Up" ko'rinadi. `docker compose ps` dagi `Restarting` va `RestartCount` ni kuzating (30-dars).

## Production'da

Lokal stek, CI va bitta serverli deploy doirasida:

- `docker compose config -q` ni CI'ning birinchi qadami qiling: majburiy o'zgaruvchi yo'qligi shu yerda chiqadi (konteyner yaratilmasdan). Chiqishni logga yozmang.
- `docker compose up -d --wait` bilan stekni ishga tushiring va chiqish kodini tekshiring; muvaffaqiyatsiz bo'lsa `docker compose ps -a` va `docker compose logs` ni artifact sifatida saqlang.
- `docker compose ps` da `(healthy)`, `Restarting` va `Exited (n)` ni kuzating; `docker inspect <konteyner> --format '{{.RestartCount}}'` crash loop'ni ko'rsatadi.
- Baza volume'ini zaxiralash `docker compose exec db pg_dump` bilan; `docker compose down -v` uni o'chirishini unutmang (26-dars).
- `.env.example` ni yangilab turing: yangi o'zgaruvchi `compose.yaml` ga qo'shilsa, bu faylga ham yozing. `:?` bilan majburiy qilingan o'zgaruvchi README'da yo'q bo'lsa yangi jamoadosh birinchi `up` da to'xtab qoladi.
- Image tegini versiya bilan qayd eting (`postgres:18-alpine`, `redis:7-alpine`), `latest` emas.

## Xulosa

- Stek: `ingest-api` navbatga yozadi, `worker` o'qiydi, `migrate` sxemani bir marta qo'llaydi; `db` va `cache` `backend` tarmog'ida, porti chiqarilmagan, host'ga faqat API `127.0.0.1` orqali.
- Konfiguratsiya `.env` va interpolatsiya orqali: majburiy qiymatlar `${VAR:?xabar}` bilan (Compose konteyner yaratmasdan to'xtaydi), ixtiyoriylari `${VAR:-default}` bilan. `.env` git'ga tushmaydi. `config` va `inspect` qiymatlarni ochiq ko'rsatadi.
- `x-app` va YAML anchor takrorlanishni kamaytiradi; Compose `x-` kalitlarni e'tiborsiz qoldiradi.
- Uzoq ishlaydigan servislar `restart: unless-stopped`, bir martalik `migrate` esa `restart: "no"`. `init: true`, SIGTERM handler va `stop_grace_period` toza to'xtatishni ta'minlaydi (worker 0.4 soniyada to'xtadi).
- Navbat API va worker'ni ajratadi: worker to'xtasa xabarlar Redis'da kutadi, lekin persistence o'chiq bo'lsa Redis qayta ishga tushganda yo'qoladi.
