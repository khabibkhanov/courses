---
n: 27
slug: depends-on
title: "depends_on, healthcheck va start tartibi"
summary: "Compose'da `depends_on` faqat konteyner ishga tushish tartibini beradi, tayyorligini emas: `ingest-api` bazadan oldin ulanib `ECONNREFUSED` bilan yiqiladi. Uchta shart (`service_started`, `service_healthy`, `service_completed_successfully`), `healthcheck` maydonlari va default qiymatlari (`interval` 30s: baza 2 soniyada tayyor bo'lsa ham 30 soniya kutiladi), `start_period` va `start_interval`, `condition` bajarilmasa `dependency failed to start` xatosi. Real `docker compose up` vaqt chizig'i va laboratoriya modelida healthy bo'lish vaqtini hisoblash."
duration: 55
sources:
  - id: compose-startup-order
    note: "`depends_on` Compose konteynerlarni bog'liqlik tartibida yaratadi va to'xtatadi; `condition` qiymatlari; `service_healthy` misoli (`pg_isready`)"
  - id: compose-services
    note: "`depends_on` uzun sintaksisi (`condition`, `restart`, `required`) va `healthcheck` maydonlari (`test`, `interval`, `timeout`, `retries`, `start_period`, `start_interval`)"
quiz:
  - q: "`ingest-api` servisida `depends_on: [db]` bor. `docker compose up -d` dan keyin `db` konteyneri `Started`, lekin `ingest-api` `Exited (1)` va logida `ECONNREFUSED 172.19.0.2:5432`. Nega?"
    options:
      - "Compose `depends_on` ni e'tiborsiz qoldirdi, chunki ikkala servis bir tarmoqda"
      - "`depends_on` faqat konteyner startini kutadi, PostgreSQL esa hali tayyor emas"
      - "`db` servisida `ports` yozilmagan, shuning uchun unga boshqa konteyner ulana olmaydi"
      - "`ingest-api` boshqa project tarmog'ida, shuning uchun `db` nomi noto'g'ri IP berdi"
    answer: 1
    explain: "Qisqa `depends_on` shartsiz `service_started` ga teng: konteyner jarayoni boshlandi, tamom. Bo'sh volume'da PostgreSQL avval ma'lumot katalogini tayyorlaydi va faqat undan keyin 5432 portda tinglaydi. Nom topilgan (xato matnida IP bor) va tarmoq ham bir xil, muammo tayyorlikda. Ichki aloqa uchun `ports` shart emas (26-dars)."
  - q: "`db` healthcheck'ida faqat `test: pg_isready -U postgres` yozilgan, `interval` yo'q. PostgreSQL 2 soniyada tayyor, lekin `docker compose up --wait` 30 soniyadan keyin qaytdi. Sababi?"
    options:
      - "`pg_isready` birinchi ulanishda 30 soniyalik timeout'ni to'liq kutib qoladi"
      - "Compose avvalgi healthcheck natijasini keshlab, 30 soniyadan keyin yangilaydi"
      - "`up --wait` servislar holatidan qat'i nazar kamida 30 soniya kutib turadi"
      - "`interval` default 30s va `start_period` yo'q: birinchi tekshiruv 30s dan keyin bo'ladi"
    answer: 3
    explain: "Defaultlar: `interval` 30s, `timeout` 30s, `retries` 3, `start_period` 0s, `start_interval` 5s. `start_period` nolga teng bo'lsa `start_interval` ishlatilmaydi va birinchi tekshiruv ham 30 soniyadan keyin bo'ladi. Yechim: qisqa `interval` yoki `start_period` bilan birga kichik `start_interval` (laboratoriyada 2 soniya natija berdi)."
  - q: "`docker compose up -d` oxirida `dependency failed to start: container l27-db-1 is unhealthy` chiqardi, chiqish kodi 1. `docker compose ps -a` da `db` `Up (unhealthy)`, `ingest-api` esa `Created`. Bu nimani anglatadi?"
    options:
      - "`db` tekshiruvi `retries` marta yiqildi va `ingest-api` start qilinmadi"
      - "`ingest-api` start paytida yiqildi va Compose uni yangi konteyner sifatida qayta yaratdi"
      - "`db` jarayoni to'xtab qoldi, `restart` policy esa uni qayta ishga tushirishga ulgurmadi"
      - "Compose `db` ni healthy deb topdi, lekin tarmoq xatosi `ingest-api` startini to'xtatdi"
    answer: 0
    explain: "`Created` holati: konteyner yaratilgan, lekin hech qachon start qilinmagan. `db` esa ishlab turibdi (`Up`), faqat healthcheck uni `unhealthy` deb belgilagan (retries marta ketma-ket xato). Shartni bajarolmagan Compose bog'liq servisni ishga tushirmaydi va xato bilan chiqadi."
  - q: "`migrate` servisi bilan `ingest-api` orasida `condition: service_completed_successfully` bor. Migratsiya skripti 3 chiqish kodi bilan tugadi. Natija qanday?"
    options:
      - "`ingest-api` baribir ishga tushadi, chunki shart `migrate` tugashini kutadi xolos"
      - "Compose `migrate` ni kod 0 qaytarguncha qayta ishga tushiradi va shu vaqtda kutadi"
      - "`ingest-api` ishga tushmaydi, `up` esa xato bilan 1 kod qaytaradi"
      - "Compose `ingest-api` ni ishga tushiradi, lekin uni `unhealthy` holatida belgilaydi"
    answer: 2
    explain: "`service_completed_successfully` faqat 0 chiqish kodini qabul qiladi. Boshqa kod xato hisoblanadi: bog'liq servis start qilinmaydi va `up` nolga teng bo'lmagan kod bilan tugaydi. Compose bu yerda qayta urinmaydi: uni `restart` policy yoki qayta `up` boshqaradi."
  - q: "Healthcheck'ga `start_period: 20s`, `start_interval: 1s` berildi. Konteyner ishga tushgach 1 soniyadan 19 soniyagacha tekshiruv muvaffaqiyatsiz (baza hali tayyor emas), 20 soniyada tayyor. Compose uni qachon `unhealthy` deb belgilaydi (`retries: 3`)?"
    options:
      - "3 soniyada: ketma-ket uchta muvaffaqiyatsiz tekshiruv `retries` ni tugatadi"
      - "Hech qachon: start_period'dagi xatolar sanalmaydi, keyin esa `healthy` bo'ladi"
      - "20 soniyada: start_period tugashi bilan yig'ilgan xatolar birdaniga hisoblanadi"
      - "1 soniyada: birinchi muvaffaqiyatsiz tekshiruvdayoq holat `unhealthy` bo'ladi"
    answer: 1
    explain: "Docker manba kodida (daemon/health.go): konteyner hali `starting` holatida va start_period ichida bo'lsa, muvaffaqiyatsiz tekshiruv `FailingStreak` ni oshirmaydi. Muvaffaqiyatli tekshiruv esa start_period tugashini kutmasdan darhol `healthy` beradi. Shuning uchun `start_period` sekin ishga tushadigan servislar uchun himoya."
  - q: "`ingest-api` `db` ga `condition: service_healthy` bilan bog'langan. Deploy'dan 3 kun o'tib `db` konteyneri OOM bilan qayta ishga tushdi. `ingest-api` esa ulanishni uzdi va javob bermayapti. Nega `depends_on` bu yerda yordam bermadi?"
    options:
      - "`depends_on` shartlari faqat `docker compose down` dagi to'xtatish tartibiga ta'sir qiladi"
      - "Compose healthcheck'ni faqat startda bajaradi, keyin `db` holati umuman tekshirilmaydi"
      - "`restart: true` default `false`, uni yozsangiz OOM restart'da ham API qayta ishga tushardi"
      - "`depends_on` faqat `up` dagi start tartibi, ish paytida qayta ulanish esa ilovaning ishi"
    answer: 3
    explain: "`depends_on` start (va stop) tartibi mexanizmi, doimiy nazorat emas. Ish paytida tiklanish ilova darajasida: pool'da reconnect, retry bilan backoff. `restart: true` faqat Compose'ning o'zi bajargan qayta ishga tushirishda (masalan `docker compose restart db`) bog'liq servisni ham qayta ishga tushiradi, konteyner runtime'ining avtomatik restart'ida emas."
task:
  title: "Healthcheck jadvali va healthy bo'lish vaqti"
  prompt: |
    Docker healthcheck jadvalini o'zingiz hisoblang. Ikki funksiyani to'ldiring:

    - `probeTimes(hc, until)` - konteyner start bo'lgan paytdan `until` soniyagacha (shu jumladan) tekshiruvlar vaqti. Start period ichida (`t < startPeriod`) qadam `startInterval`, lekin start period chegarasidan o'tib ketmaydi (`min(startInterval, startPeriod - t)`). Start period tugagach qadam `interval`. `startPeriod` nolga teng bo'lsa birinchi tekshiruv `interval` dan keyin bo'ladi.
    - `healthyAt(readyAfter, hc, until)` - servis `readyAfter` soniyada tayyor bo'ladi; healthy bo'lish vaqti shu paytdan keyingi (yoki shu paytdagi) birinchi tekshiruv. Bunday tekshiruv yo'q bo'lsa `null`.

    Starter start period va `startInterval` ni e'tiborsiz qoldiradi va tayyorlikni hisobga olmaydi. Testlar qo'lda hisoblangan jadvallarni va `ops.compose` modelining 12 tasodifiy sozlamadagi natijasini solishtiradi.
  lang: ts
  starter: |
    // Healthcheck jadvali (soniyada). Docker (moby daemon/health.go) birinchi tekshiruvni
    // start_period ichida har `startInterval` da, start_period tugagach har `interval` da o'tkazadi.
    type Hc = { interval: number; startPeriod: number; startInterval: number };

    // `until` soniyagacha bo'lgan tekshiruv vaqtlari (konteyner start bo'lgan paytdan, soniyada).
    function probeTimes(hc: Hc, until: number): number[] {
      // TODO: start_period ichida startInterval qadami, undan keyin interval qadami
      const out: number[] = [];
      for (let t = hc.interval; t <= until; t += hc.interval) out.push(t);
      return out;
    }

    // Servis `readyAfter` soniyada tayyor bo'ladi. Healthy bo'lish vaqti: tayyor bo'lgandan keyingi birinchi tekshiruv.
    function healthyAt(readyAfter: number, hc: Hc, until = 600): number | null {
      // TODO
      return probeTimes(hc, until)[0] ?? null;
    }

    console.log("default:", healthyAt(1.5, { interval: 30, startPeriod: 0, startInterval: 5 }));
    console.log("start_interval 1s:", healthyAt(1.5, { interval: 10, startPeriod: 20, startInterval: 1 }));
  solution: |
    // Healthcheck jadvali (soniyada). Docker (moby daemon/health.go) birinchi tekshiruvni
    // start_period ichida har `startInterval` da, start_period tugagach har `interval` da o'tkazadi.
    type Hc = { interval: number; startPeriod: number; startInterval: number };

    // `until` soniyagacha bo'lgan tekshiruv vaqtlari (konteyner start bo'lgan paytdan, soniyada).
    function probeTimes(hc: Hc, until: number): number[] {
      const out: number[] = [];
      let t = 0;
      while (true) {
        // start_period ichida startInterval, lekin davr chegarasidan o'tib ketmaydi
        const step = t < hc.startPeriod ? Math.min(hc.startInterval, hc.startPeriod - t) : hc.interval;
        if (step <= 0) break;
        t += step;
        if (t > until) break;
        out.push(t);
      }
      return out;
    }

    // Servis `readyAfter` soniyada tayyor bo'ladi. Healthy bo'lish vaqti: tayyor bo'lgandan keyingi birinchi tekshiruv.
    function healthyAt(readyAfter: number, hc: Hc, until = 600): number | null {
      return probeTimes(hc, until).find((t) => t >= readyAfter) ?? null;
    }

    console.log("default:", healthyAt(1.5, { interval: 30, startPeriod: 0, startInterval: 5 }));
    console.log("start_interval 1s:", healthyAt(1.5, { interval: 10, startPeriod: 20, startInterval: 1 }));
  solutionNotes: |
    - Jadvalni qadamma-qadam quring: `t` dan boshlab har safar qadamni joriy `t` ga qarab tanlang. Start period ichida qadam `startInterval`, lekin `startPeriod - t` dan oshmasligi kerak (aks holda start period chegarasidan sakrab o'tib ketasiz).
    - `startPeriod = 0` bo'lsa `t < startPeriod` yolg'on, shuning uchun birinchi tekshiruv ham `interval` dan keyin: bu defaultdagi 30 soniyalik kutishning sababi.
    - `healthyAt` birinchi muvaffaqiyatli tekshiruvni qidiradi: `t >= readyAfter`. Tekshiruv tayyor bo'lgandan oldin bo'lsa muvaffaqiyatsiz (start period ichida hisoblanmaydi), shuning uchun u o'tkazib yuboriladi.
    - Haqiqiy tizimda har tekshiruv o'zi ham vaqt oladi (`timeout` gacha), shuning uchun model chegara holatni soddalashtiradi: real healthy vaqti odatda sal kechroq.
  checklist:
    - "start_period ichida qadam startInterval, chegaradan o'tib ketmaydi"
    - "start_period tugagach qadam interval"
    - "startPeriod 0 bo'lsa birinchi tekshiruv interval dan keyin"
    - "healthyAt tayyor bo'lgandan keyingi birinchi tekshiruvni qaytaradi, bo'lmasa null"
---

## Muammo

`docker compose up -d` dan keyin `db` konteyneri `Started`, `ingest-api` esa bir soniyadan keyin `Exited (1)`. Logda bitta qator: `db: ECONNREFUSED 172.19.0.2:5432`. Faylda `depends_on: [db]` yozilgan, xato esa baribir chiqdi. Qayta `docker compose up -d` qilsangiz ishlaydi, chunki baza endi tayyor. Shu uchun jamoa "birinchi `up` ba'zan yiqiladi" deb ikkinchi marta ishga tushirishni odat qiladi, CI'da esa bu flaky build'ga aylanadi (35-dars).

Sabab shundaki, "konteyner ishga tushdi" va "servis tayyor" bir narsa emas. PostgreSQL bo'sh ma'lumot katalogida avval `initdb` ni bajaradi, vaqtincha serverni faqat unix socket'da ishga tushiradi, keyin to'liq qayta ishga tushadi va faqat shundan keyin 5432 portda ulanish qabul qiladi. Konteyner jarayoni esa birinchi soniyadayoq ishlayapti. Bu dars Compose'ning start tartibi mexanizmini (`depends_on` shartlari va `healthcheck`) o'rgatadi va uning chegarasini ko'rsatadi.

## Asosiy g'oya

### `depends_on` nimani kafolatlaydi

Compose konteynerlarni bog'liqlik tartibida yaratadi va ishga tushiradi, to'xtatganda teskari tartibda to'xtatadi va o'chiradi. Bog'liqlik `depends_on` dan, shuningdek `links`, `volumes_from` va `network_mode: "service:..."` dan aniqlanadi. Qisqa shakl (`depends_on: [db]`) bitta narsani kafolatlaydi: `db` konteyneri start qilingan. Hujjatning o'zi aytadi: Compose konteyner "tayyor" bo'lishini kutmaydi, faqat ishlayotganini.

Tayyorlikni kutish uchun uzun shakl va `condition` kerak:

| Shart | Qachon bajarilgan hisoblanadi |
|---|---|
| `service_started` | bog'liq konteyner start qilindi (qisqa shaklning o'zi) |
| `service_healthy` | bog'liq konteynerning healthcheck holati `healthy` |
| `service_completed_successfully` | bog'liq konteyner chiqish kodi `0` bilan tugadi |

`service_completed_successfully` bir martalik vazifalar uchun: migratsiya, seed, config generatsiyasi. Uzun shaklda yana ikki maydon bor: `required: false` (bog'liq servis yo'q yoki ishga tushmasa ham Compose faqat ogohlantiradi, to'xtatmaydi) va `restart: true` (Compose'ning o'zi bajargan aniq qayta ishga tushirishdan, masalan `docker compose restart db` dan keyin bog'liq servisni ham qayta ishga tushiradi; runtime'ning avtomatik restart'ini hisobga olmaydi).

### Healthcheck

Healthcheck konteyner ichida vaqti-vaqti bilan bajariladigan buyruq: chiqish kodi 0 bo'lsa muvaffaqiyatli. Docker konteyner holatini `starting`, `healthy` yoki `unhealthy` deb yuritadi. PostgreSQL uchun odatiy tekshiruv `pg_isready`:

```yaml
healthcheck:
  test: ["CMD-SHELL", "pg_isready -U postgres"]
  interval: 5s
  timeout: 3s
  retries: 5
```

`test` ro'yxat shaklida `CMD` (buyruq shell'siz) yoki `CMD-SHELL` (buyruq konteynerning `/bin/sh` i orqali), yoki oddiy satr (u `CMD-SHELL` ga teng). `NONE` yoki `disable: true` image'dan kelgan healthcheck'ni o'chiradi. Healthcheck ichida `$POSTGRES_USER` kabi o'zgaruvchini konteyner muhitidan o'qimoqchi bo'lsangiz, Compose uni fayl yuklanayotganda o'zi almashtirmasligi uchun `$$POSTGRES_USER` deb yozing.

## Chuqurroq: default qiymatlar va vaqt jadvali

Healthcheck maydonlarining default qiymatlari Compose spetsifikatsiyasi va Docker daemon manba kodida (moby `daemon/health.go`) bir xil:

| Maydon | Default | Ma'nosi |
|---|---|---|
| `interval` | 30s | tekshiruvlar orasidagi vaqt; birinchi tekshiruv ham shundan keyin |
| `timeout` | 30s | bitta tekshiruv shundan uzoq cho'zilsa muvaffaqiyatsiz hisoblanadi |
| `retries` | 3 | ketma-ket shuncha muvaffaqiyatsizlikdan keyin `unhealthy` |
| `start_period` | 0s | konteyner "qizish" davri: ichidagi muvaffaqiyatsizliklar hisoblanmaydi |
| `start_interval` | 5s | faqat start_period ichida tekshiruvlar orasidagi vaqt |

Jadvalni manba kodidan o'qish mumkin. `monitor` funksiyasi keyingi tekshiruvgacha vaqtni shunday tanlaydi: agar konteyner start bo'lganiga `start_period` dan ko'p vaqt o'tgan bo'lsa `interval`; aks holda va hali `starting` holatida bo'lsa `start_interval`, lekin start period qolgan qismidan oshmaydigan qilib. Demak `start_period: 0` (default) bo'lsa `start_interval` umuman ishlatilmaydi va birinchi tekshiruv `interval`, ya'ni 30 soniyadan keyin bo'ladi. Muvaffaqiyatli tekshiruv `FailingStreak` ni nolga tushiradi va `healthy` beradi. Muvaffaqiyatsiz tekshiruv esa konteyner hali `starting` va start_period ichida bo'lsa hisoblanmaydi, aks holda `FailingStreak` bittaga oshadi va `retries` ga yetsa holat `unhealthy` bo'ladi.

Shuning uchun uchta sozlama bir xil bazada ancha boshqacha natija beradi. Quyidagi mantiq: `interval` kichik bo'lsa tekshiruv tez-tez, lekin har tekshiruv konteynerda jarayon ishga tushiradi (yengil bo'lmasa, yuk beradi). Shu sababli ikki bosqichli sxema foydali: `start_period` + kichik `start_interval` ishga tushish paytida tez tekshiradi, keyin esa `interval` bilan siyrak.

```mermaid
stateDiagram-v2
  [*] --> starting: konteyner start
  starting --> healthy: tekshiruv 0 qaytardi
  starting --> unhealthy: start_period tugagach retries marta xato
  healthy --> unhealthy: retries marta ketma-ket xato
  unhealthy --> healthy: tekshiruv 0 qaytardi
```

Compose bu holatlarni `up` paytida kuzatadi. `service_healthy` sharti bor servis oldida `Container <nom> Waiting` yozuvi chiqadi va `healthy` bo'lgach `Healthy`. Konteyner `unhealthy` bo'lsa yoki healthcheck umuman e'lon qilinmagan bo'lsa, Compose kutishni to'xtatadi va `dependency failed to start` xatosi bilan chiqadi. `docker compose up --wait` esa hamma servis (healthcheck bo'lsa `healthy`) ishga tushguncha kutadi va skriptlarda qulay.

## Misol: race, vaqt chizig'i va xatolar

Bitta fayl: `db` (healthcheck bilan), bir martalik `migrate` (2.5 soniyada tugaydigan skript) va `ingest-api` (ishga tushganda bazaga bir marta ulanadi, ulana olmasa 1 kod bilan chiqadi). Avval kutilmagan holat: `depends_on: [db]` qisqa shaklda.

```bash
docker compose -f compose.race.yaml up -d
docker compose -f compose.race.yaml ps -a
docker compose -f compose.race.yaml logs ingest-api --no-log-prefix
```

```text
 Container l27-db-1 Started
 Container l27-ingest-api-1 Started
NAME               SERVICE      STATUS
l27-db-1           db           Up 3 seconds
l27-ingest-api-1   ingest-api   Exited (1) 2 seconds ago
db: ECONNREFUSED 172.19.0.2:5432
```

Race ko'rinib turibdi: ikkala konteyner deyarli bir vaqtda start bo'ldi (0.4 va 0.6 soniya), baza esa hali port ochmagan. Endi `service_healthy` va `service_completed_successfully` bilan. Chiqishdagi har qatorga `up` boshlangandan o'tgan soniyalar qo'yildi (`Creating`, `Starting` qatorlari tushirib qoldirilgan):

```yaml
services:
  db:
    image: postgres:18-alpine
    environment:
      POSTGRES_PASSWORD: dev
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 3s
      retries: 5
  migrate:
    image: node:22-alpine
    working_dir: /app
    volumes: ["./app:/app:ro"]
    command: ["node", "migrate.js"]
    environment:
      MIGRATE_EXIT: ${MIGRATE_EXIT:-0}
    depends_on:
      db: { condition: service_healthy }
  ingest-api:
    image: node:22-alpine
    working_dir: /app
    volumes: ["./app:/app:ro"]
    command: ["node", "api.js"]
    depends_on:
      db: { condition: service_healthy }
      migrate: { condition: service_completed_successfully }
```

```text
  0.4s  Container l27-db-1 Started 
  0.4s  Container l27-db-1 Waiting 
  5.9s  Container l27-db-1 Healthy 
  6.0s  Container l27-migrate-1 Started 
  6.0s  Container l27-migrate-1 Waiting 
  8.5s  Container l27-migrate-1 Exited 
  8.6s  Container l27-ingest-api-1 Started 
```

Zanjir ko'rinadi: `db` 5.9 soniyada `healthy` (birinchi tekshiruv 5 soniyada, `interval: 5s`), shundan keyin `migrate` start bo'ldi va 2.5 soniyadan keyin tugadi, so'ng `ingest-api` ishga tushdi. `docker compose ps -a` da `l27-db-1 ... (healthy)`, `l27-migrate-1 Exited (0)`, `ingest-api` ishlayapti, logida `db: connected`. Healthcheck natijasi `docker inspect l27-db-1 --format '{{json .State.Health}}'` da: `Status`, `FailingStreak` va oxirgi 5 tekshiruv (`Log`) chiqishi, masalan `/run/postgresql:5432 - accepting connections`.

Endi healthcheck vaqtiga ta'siri. Uchta fayl, faqat `healthcheck` bloki farq qiladi; `db` ni `docker compose up -d --wait` bilan ishga tushirib, qaytguncha o'tgan vaqt o'lchandi (PostgreSQL bo'sh volume'da 2 soniya atrofida tayyor bo'ladi):

```bash
# 1) faqat test      2) interval: 5s      3) interval: 10s, start_period: 20s, start_interval: 1s
time docker compose -f hc-default.yaml up -d --wait
```

```text
hc-default (faqat test):                 healthy after 30.9s
hc-5s (interval: 5s):                    healthy after 5.8s
hc-start (start_period 20s, 1s):         healthy after 2.0s
```

Baza hamma holatda bir xil tez tayyor bo'ldi, farq faqat kuzatuv jadvalida. Default sozlama `up --wait` yoki bog'liq servisni 30 soniya to'xtatib turadi. Endi xatolar. Birinchisi, healthcheck hech qachon o'tmaydi (`pg_isready -p 5999`, `retries: 2`, `interval: 2s`). Ikkinchisi, `migrate` 3 kodi bilan tugaydi (`MIGRATE_EXIT=3`):

```bash
docker compose -f compose.bad.yaml up -d; echo "exit=$?"
MIGRATE_EXIT=3 docker compose up -d; echo "exit=$?"
```

```text
  5.0s  Container l27-db-1 Error dependency db failed to start
  5.0s  Container l27-ingest-api-1 not started: condition "service_healthy" of service "db" not met
  5.0s dependency failed to start: container l27-db-1 is unhealthy
exit=1
  8.6s  Container l27-migrate-1 Error service "migrate" didn't complete successfully: exit 3
  8.6s  Container l27-ingest-api-1 not started: condition "service_completed_successfully" of service "migrate" not met
  8.6s service "migrate" didn't complete successfully: exit 3
exit=1
```

Birinchi holatda `db` `Up (unhealthy)`, `ingest-api` esa `Created`: konteyner yaratilgan, lekin start qilinmagan. `FailingStreak` 2 ga yetdi (`retries: 2`) va holat `unhealthy` bo'ldi. Ikkinchi holatda `migrate` `Exited (3)`. Ikkala holatda `up` 1 kodi bilan tugaydi, shuning uchun CI skripti buni sezadi.

### Laboratoriya: modelda start tartibi

`ops.compose` modeli xuddi shu sxemani qayta ishlaydi. `behavior` parametri servis qachon tayyor bo'lishini (`readyAfter`) va bir martalik servis qachon tugashini (`exitAfter`) beradi. Model soatni mantiqiy soniyalarda yuritadi va restart policy'ni hisobga olmaydi. Chiqish ko'p bo'lgani uchun `Creating`/`Created`/`Starting` qatorlari filtrlangan:

```ops run
const yml = `name: l27
services:
  db:
    image: postgres:18-alpine
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
  migrate:
    image: node:22-alpine
    depends_on:
      db: { condition: service_healthy }
  ingest-api:
    image: node:22-alpine
    depends_on:
      db: { condition: service_healthy }
      migrate: { condition: service_completed_successfully }
`;
const p = ops.compose.load(yml).up({ behavior: { db: { readyAfter: 1.5 }, migrate: { exitAfter: 2.5 } } });
const rows = p.lines.filter(([, l]) => !/Creat|Starting|Network/.test(l)).map(([t, l]) => `[${t.toFixed(1).padStart(5)}s] ${l}`);
console.log([...new Set(rows)].join("\n"));
```

```text
[  0.0s] Container l27-db-1  Started
[  0.0s] Container l27-db-1  Waiting
[  0.0s] Container l27-migrate-1  Waiting
[  5.0s] (health_status: healthy) l27-db-1
[  5.0s] Container l27-db-1  Healthy
[  5.0s] Container l27-migrate-1  Started
[  7.5s] (exited: 0) l27-migrate-1
[  7.5s] Container l27-migrate-1  Exited
[  7.5s] Container l27-ingest-api-1  Started
```

Model real vaqt chizig'ini takrorlaydi: tayyor bo'lish 1.5 soniyada, lekin healthy 5 soniyada (birinchi tekshiruv), migratsiya yana 2.5 soniya, `ingest-api` 7.5 soniyada. Modelning farqi: u start va kutish vaqtlarini hisobga olmaydi (real chiqishda har qadam 0.1-0.4 soniya qo'shadi) va `Waiting` qatorini har bog'liq servis uchun alohida chiqaradi. Endi uchta healthcheck sozlamasi va hech qachon healthy bo'lmaydigan db:

```ops run
const mk = (hc: string) => `services:
  db:
    image: postgres:18-alpine
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
${hc}
`;
const cases: [string, string][] = [
  ["faqat test (default)", ""],
  ["interval: 5s", "      interval: 5s"],
  ["start_period 20s, start_interval 1s", "      interval: 10s\n      start_period: 20s\n      start_interval: 1s"],
];
const rows = cases.map(([sozlama, hc]) => {
  const p = ops.compose.load(mk(hc)).up({ behavior: { db: { readyAfter: 1.5 } } });
  p.advance(100);
  const ev = p.lines.find(([, l]) => l.includes("health_status: healthy"));
  return { sozlama, healthyAt: ev ? ev[0] : null };
});
ops.table(rows);
const bad = ops.compose.load(mk("      interval: 2s\n      retries: 2") + `  api:
    image: x
    depends_on:
      db: { condition: service_healthy }
`).up({ behavior: { db: { unhealthy: true } } });
const u = bad.lines.find(([, l]) => l.includes("health_status: unhealthy"));
console.log(`unhealthy: ${u![0]} s`, bad.error);
```

```text
 sozlama                             | healthyAt
-------------------------------------+-----------
 faqat test (default)                | 30
 interval: 5s                        | 5
 start_period 20s, start_interval 1s | 2
unhealthy: 4 s dependency failed to start: container app-db-1 is unhealthy
```

Model real o'lchovga mos: default 30, `interval: 5s` 5 va `start_interval: 1s` bilan 2 soniya (real 30.9, 5.8 va 2.0: farq `up` va tekshiruv jarayonining o'zi olgan vaqt). `unhealthy` holatda model real xabarning o'zini beradi: `dependency failed to start`, bunda `retries: 2` va `interval: 2s` uchun 4 soniya (ikkinchi muvaffaqiyatsiz tekshiruv). Realda esa 5 soniya bo'ldi (har tekshiruv `pg_isready` jarayonini ishga tushirishga ham vaqt ketadi).

### Mashq: healthcheck jadvali

Jadvalni o'zingiz hisoblang: `probeTimes` start period ichida va undan keyin tekshiruv vaqtlarini beradi, `healthyAt` esa tayyor bo'lgandan keyingi birinchisini topadi. Starter faqat `interval` bo'yicha hisoblaydi.

```ops run
// Healthcheck jadvali (soniyada). Docker (moby daemon/health.go) birinchi tekshiruvni
// start_period ichida har `startInterval` da, start_period tugagach har `interval` da o'tkazadi.
type Hc = { interval: number; startPeriod: number; startInterval: number };

// `until` soniyagacha bo'lgan tekshiruv vaqtlari (konteyner start bo'lgan paytdan, soniyada).
function probeTimes(hc: Hc, until: number): number[] {
  // TODO: start_period ichida startInterval qadami, undan keyin interval qadami
  const out: number[] = [];
  for (let t = hc.interval; t <= until; t += hc.interval) out.push(t);
  return out;
}

// Servis `readyAfter` soniyada tayyor bo'ladi. Healthy bo'lish vaqti: tayyor bo'lgandan keyingi birinchi tekshiruv.
function healthyAt(readyAfter: number, hc: Hc, until = 600): number | null {
  // TODO
  return probeTimes(hc, until)[0] ?? null;
}

console.log("default:", healthyAt(1.5, { interval: 30, startPeriod: 0, startInterval: 5 }));
console.log("start_interval 1s:", healthyAt(1.5, { interval: 10, startPeriod: 20, startInterval: 1 }));
```

```ops test
check("start_period yo'q: birinchi tekshiruv interval'dan keyin", () => probeTimes({ interval: 30, startPeriod: 0, startInterval: 5 }, 100).join() === "30,60,90");
check("start_period ichida startInterval qadami, keyin interval", () => probeTimes({ interval: 10, startPeriod: 12, startInterval: 5 }, 40).join() === "5,10,12,22,32");
check("default: 1.5 s da tayyor servis 30 s da healthy", () => healthyAt(1.5, { interval: 30, startPeriod: 0, startInterval: 5 }) === 30);
check("start_interval 1s: healthy 2 s da", () => healthyAt(1.5, { interval: 10, startPeriod: 20, startInterval: 1 }) === 2);
check("tayyor bo'lmasa healthy ham yo'q", () => healthyAt(1000, { interval: 5, startPeriod: 0, startInterval: 5 }, 100) === null);
check("ops.compose modeli bilan 12 tasodifiy sozlama", () => {
  const rnd = ops.prng(7);
  const pick = <T,>(xs: T[]) => xs[Math.floor(rnd() * xs.length)];
  for (let i = 0; i < 12; i++) {
    const hc = { interval: pick([3, 5, 10, 30]), startPeriod: pick([0, 10, 20]), startInterval: pick([1, 2, 5]) };
    const readyAfter = pick([0.5, 1.5, 4, 9, 22, 41]);
    const yml = `services:\n  db:\n    image: x\n    healthcheck:\n      test: [CMD-SHELL, "true"]\n      interval: ${hc.interval}s\n      start_period: ${hc.startPeriod}s\n      start_interval: ${hc.startInterval}s\n`;
    const p = ops.compose.load(yml).up({ behavior: { db: { readyAfter } } });
    p.advance(300);
    const ev = p.lines.find(([, l]) => l.includes("health_status: healthy"));
    if (healthyAt(readyAfter, hc, 300) !== (ev ? ev[0] : null)) return false;
  }
  return true;
});
```

## Qachon qo'llamaslik kerak

- **Healthcheck ilova ichidagi qayta ulanishni almashtirmaydi.** `depends_on` faqat `up` paytida ishlaydi. Baza keyin qayta ishga tushsa (OOM, upgrade, `docker compose restart db`), ilova o'zi qayta ulanishi kerak: pool'da reconnect va backoff bilan retry. Production'da (Kubernetes) tartib kafolati umuman yo'q, shu sababli ilova baza yo'qligiga chidamli yozilishi shart; `depends_on` faqat lokal muhitda keraksiz yiqilishlarni kamaytiradi.
- **`pg_isready` ilova ishlashini isbotlamaydi.** U server ulanishni qabul qilayotganini ko'rsatadi, lekin ma'lumotlar bazasi, rol yoki migratsiya tayyormi, ko'rsatmaydi. Migratsiya uchun alohida `service_completed_successfully` bosqichi qo'ying.
- **Juda tez `interval` zararli.** `interval: 1s` har soniyada konteynerda yangi jarayon ishga tushiradi. Ishga tushish uchun `start_period` + `start_interval`, barqaror holat uchun 10-30 soniyalik `interval` yaxshiroq.
- **Healthcheck'siz `service_healthy`.** Bog'liq servisda healthcheck bo'lmasa Compose `has no healthcheck configured` kabi xato beradi. Image'ning o'z `HEALTHCHECK` i bo'lishi mumkin, lekin uni ko'rib chiqing (`docker inspect`) va kerak bo'lsa Compose faylida aniq yozing.
- **Wait skriptlari (`wait-for-it.sh`) eski yechim.** Ilova ichida "baza tayyor bo'lguncha kut" sikli ishlaydi, lekin bu mantiq har image'ga nusxalanadi. Healthcheck + `depends_on` deklarativ va bitta joyda.

## Production'da

Compose lokal muhit va CI uchun, shu doirada nimani kuzatish kerak:

- `docker compose ps -a` da `STATUS` ustuniga qarang: `(healthy)`, `(unhealthy)`, `(health: starting)` va `Exited (n)`. `Created` holati servis hech qachon start bo'lmaganini bildiradi, sababi odatda `depends_on` sharti.
- `docker inspect <konteyner> --format '{{json .State.Health}}'` oxirgi 5 tekshiruv chiqishini beradi: `unhealthy` sababini shu yerdan o'qing.
- CI skriptida `docker compose up -d --wait` ishlating va chiqish kodini tekshiring; kutish chegarasi uchun `--wait-timeout <soniya>`. Xato bo'lsa `docker compose logs` va `ps -a` ni saqlab qo'ying (35-darsda CI testlari).
- Healthcheck'ni sekin ishga tushadigan servis uchun `start_period` bilan, tezkor tekshirish uchun kichik `start_interval` bilan sozlang, `timeout` ni tekshiruv buyrug'idan bir oz kattaroq qiling.
- Production'da bu vazifani Kubernetes'dagi readiness va startup probe'lar bajaradi: ularning mantig'i shu yerdagiga o'xshash, lekin trafikni boshqaradi (54-dars).

## Xulosa

- Qisqa `depends_on` faqat start tartibini beradi. Tayyorlik uchun `condition: service_healthy`, bir martalik vazifalar uchun `service_completed_successfully`.
- Healthcheck defaultlari: `interval` 30s, `timeout` 30s, `retries` 3, `start_period` 0s, `start_interval` 5s. `start_period` nol bo'lsa birinchi tekshiruv ham 30 soniyadan keyin.
- `start_period` ichidagi muvaffaqiyatsizliklar hisoblanmaydi; muvaffaqiyatli tekshiruv darhol `healthy` beradi. Qisqa `start_interval` lokal muhitda kutish vaqtini sekundlarga tushiradi.
- Shart bajarilmasa (`unhealthy`, nolga teng bo'lmagan chiqish kodi) Compose bog'liq servisni ishga tushirmaydi, `dependency failed to start` yoki `didn't complete successfully` xatosi bilan 1 kodi qaytaradi.
- `depends_on` doimiy nazorat emas: ishlayotgan stekda baza qayta ishga tushsa, ilovaning o'zi qayta ulanishi kerak.
