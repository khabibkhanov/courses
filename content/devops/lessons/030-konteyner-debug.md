---
n: 30
slug: konteyner-debug
title: "Konteyner debug: logs, exec, inspect, stats va events"
summary: "Konteyner ishlamayotganda tartibli tashxis: holat (`docker ps -a`, `docker inspect --format`), chiqish kodi (`Exited (137)`, `Exited (143)`, `126`, `127`) va `OOMKilled`, loglar (`docker logs --tail --since -t`, `docker compose logs`: faqat PID 1 ning stdout va stderr'i), ichkariga kirish (`exec`, `top`, `diff`, `cp`), shell'siz distroless uchun `--pid=container:` va `--network=container:` bilan sidecar, resurslar (`docker stats`) va vaqt bo'yicha hodisalar (`docker events`: `oom`, `die`, `restart`). Real misollar: crash loop (restart backoff 0.2-1.7 soniya), OOM (64 MiB limit), `docker stop` 10.3 soniya (handler yo'q) va 0.2 soniya (`--init`). Laboratoriyada `ops.docker.Engine`."
duration: 55
sources:
  - id: docker-cli
    note: "`docker logs`, `exec`, `inspect --format`, `stats`, `events`, `top`, `diff`, `cp`, `port` buyruqlari va bayroqlari"
  - id: docker-run
    note: "`--pid`, `--network container:<nom>`, `--memory`, `--restart`, `--init`, `--stop-timeout` bayroqlari; exit status 125, 126, 127"
quiz:
  - q: "`docker compose ps -a` da `hog` servisi `Exited (137) 5 seconds ago`. Logda oxirgi qator `hog: held 50 MB`, hech qanday xato yo'q. `docker inspect l30-hog-1 --format '{{.State.OOMKilled}} {{.HostConfig.Memory}}'` esa `true 67108864` ni berdi. Nima bo'lgan?"
    options:
      - "Ilova heap to'lganini sezib, o'zi hech narsa log qilmasdan `process.exit(137)` chaqirgan"
      - "Kimdir `docker stop` qilgan va Node timeout'dan keyin SIGKILL bilan yopilgan"
      - "Konteyner 64 MiB limitga yetib, kernel OOM killer jarayonni SIGKILL bilan o'ldirgan"
      - "Konteyner qatlami 64 MiB diskni to'ldirib, Docker uni majburan to'xtatgan"
    answer: 2
    explain: "137 = 128 + 9 (SIGKILL), `OOMKilled: true` va `HostConfig.Memory` limit (67108864 bayt = 64 MiB) sababni aniq ko'rsatadi. SIGKILL ilova tomonidan ushlanmaydi, shuning uchun logda xato yo'q. Yechim: limitni oshirish yoki xotira sarfini (oqish, katta massiv) kamaytirish. Shuningdek `docker events` da `oom` hodisasi `die` dan oldin chiqadi."
  - q: "Ilova loglarni `/app/logs/app.log` fayliga yozadi. Konteyner ishlayapti, lekin `docker logs` bo'sh. Nega?"
    options:
      - "`docker logs` faqat asosiy jarayonning stdout va stderr'ini ko'rsatadi"
      - "`docker logs` eski yozuvlarni ko'rsatmaydi, u faqat `-f` bilan birga ishlaydi"
      - "Log fayl `.dockerignore` ga kiritilgani uchun logging driver uni o'qiy olmaydi"
      - "Docker log'ni konteyner to'xtagandan keyingina fayldan yig'ib ko'rsatadi"
    answer: 0
    explain: "Logging driver (bu muhitda `json-file`) konteyner PID 1 ning stdout va stderr oqimlarini oladi. Konteynerda log faylga yozish 12-factor'ga zid (loglar oqim), ular konteyner qatlamida to'planadi va `docker logs` da ko'rinmaydi. Eng sodda yechim: stdout'ga yozish."
  - q: "`ingest-api` distroless image'da ishlayapti. `docker exec -it l30-ingest-api-1 sh` `exec: \"sh\": executable file not found in $PATH` xatosini berdi. Tarmoq muammosini tekshirish uchun nima qilish kerak?"
    options:
      - "Image'ni debian asosida `sh` bilan qayta yig'ib, production'ga deploy qilish"
      - "`docker exec --privileged` bilan kirib, yetishmayotgan `sh` ni ochib olish"
      - "Hech narsa qilib bo'lmaydi: distroless konteyner tarmog'i tashqaridan yopiq"
      - "Uning PID va network namespace'iga `alpine` sidecar konteyner ulash"
    answer: 3
    explain: "Namespace'lar konteynerga bog'langan (7-dars), shuning uchun yangi konteyner nishonning PID va tarmoq namespace'ini qo'shilib olishi mumkin. Real tajribada sidecar `ps` da nishonning PID 1 `/nodejs/bin/node server.js` ni ko'rdi va `wget localhost:3000` ishladi. Production image shell'siz qoladi, tekshiruv alohida konteyner orqali."
  - q: "Ikki servis `docker stop` qilindi. Birinchisi `Exited (137)` bo'lib 10.3 soniyada, ikkinchisi `Exited (143)` bo'lib 0.2 soniyada to'xtadi (`--init` bilan). Ikkalasida ham Node.js SIGTERM handler'i yo'q. Farq nimadan?"
    options:
      - "Ikkinchi servis tezroq mashinada ishlagan, shuning uchun signalni ertaroq bajargan"
      - "Birinchisida Node PID 1 bo'lib SIGTERM'ni tutmagan, ikkinchisida tini uni Node'ga uzatgan"
      - "137 ilova ichidagi xatoni bildiradi, 143 esa handler muvaffaqiyatli tugaganini"
      - "`--init` `docker stop` da SIGTERM o'rniga darhol SIGKILL yuboradi, shuning uchun tez"
    answer: 1
    explain: "Exit kod 128+n: 137 = SIGKILL (9), 143 = SIGTERM (15). SIGTERM handler yozilsa 0 bilan 0.1 soniyada chiqadi (o'lchandi). PID 1 qoidasi 14 va 22-darslarda, `docker stop` default timeout'i 10 soniya."
  - q: "`docker ps -a` da servis `Restarting (1) 2 seconds ago` holatida turibdi. Birinchi qadam nima?"
    options:
      - "`docker exec -it` bilan ichkariga kirib, jarayon va fayllarni tekshirish"
      - "`docker logs --tail` va `docker inspect` orqali chiqish sababini ko'rish"
      - "`docker stats --no-stream` bilan CPU va xotira sarfini o'lchab ko'rish"
      - "`docker system prune` bilan eski keshni tozalab, servisni qayta yaratish"
    answer: 1
    explain: "`Restarting` konteyner crash loop'da: ishga tushadi, chiqadi, Docker backoff bilan qayta ishga tushiradi (100 ms dan boshlab ikki baravar, 60 soniyagacha). Ichkariga kirib bo'lmaydi, shuning uchun chiqish sababi log va `inspect` dan olinadi. Real tajribada log `getaddrinfo ENOTFOUND dbb` ni ko'rsatdi: servis nomida xato."
  - q: "Servis kutilmaganda yo'q bo'ldi, logda hech narsa yo'q, keyin `docker compose ps -a` da `Exited (137)`. Vaqt bo'yicha nima bo'lganini qaysi buyruq ko'rsatadi?"
    options:
      - "`docker logs -f`: u konteynerning o'tmishdagi daemon hodisalarini qayta o'ynaydi"
      - "`docker stats --no-stream`: u o'chgan konteyner uchun ham xotira tarixini beradi"
      - "`docker top`: u tugagan jarayonlarning signal va chiqish vaqtlarini ko'rsatadi"
      - "`docker events --since <vaqt> --filter container=<nom>` buyrug'i"
    answer: 3
    explain: "`docker events` daemon hodisalarining oqimi: `--since` va `--until` bilan o'tgan davrni ham o'qiydi (daemon xotirasida cheklangan miqdorda). Real tajribada `oom` hodisasi `die` (`exitCode=137`) dan oldin ko'rindi. `stats` va `top` faqat ishlayotgan konteynerni, `logs` esa ilova yozgan qatorlarni beradi."
task:
  title: "Chiqish kodini tushuntirish va restart backoff"
  prompt: |
    Ikkita funksiyani to'ldiring:

    - `explainExit(code, oomKilled)` - chiqish kodini tavsiflaydi. `oomKilled` bo'lsa `{ kind: "oom" }`. `0` - `ok`, `126` - `not-executable`, `127` - `not-found`. 129 dan 192 gacha kod `128 + signal` hisoblanadi: `{ kind: "signal", signal }`, nomi `SIGNALS` jadvalidan (jadvalda yo'q bo'lsa `SIG<n>`). Qolgan noldan farqli kodlar `error`.
    - `backoffDelaysMs(restarts)` - restart policy kutish vaqtlari ro'yxati: birinchisi 100 ms, har keyingisi 2 baravar, 60000 ms dan oshmaydi.

    Starter noldan farqli hamma kodni `error` deb hisoblaydi va doim 100 ms qaytaradi. Testlar qo'lda hisoblangan qiymatlarni va `ops.docker.Engine` modelining `stop` kodlari hamda restart backoff'ini solishtiradi.
  lang: ts
  starter: |
    type Exit = { kind: "ok" | "error" | "signal" | "oom" | "not-executable" | "not-found"; signal?: string };

    const SIGNALS: Record<number, string> = { 1: "SIGHUP", 2: "SIGINT", 6: "SIGABRT", 9: "SIGKILL", 11: "SIGSEGV", 13: "SIGPIPE", 15: "SIGTERM" };

    // Konteyner chiqish kodini tushuntiring.
    //  - oomKilled bo'lsa har doim "oom" (kod odatda 137, lekin sabab OOM)
    //  - 0 -> "ok"; 126 -> "not-executable"; 127 -> "not-found"
    //  - 129..192 oralig'idagi kod = 128 + signal raqami -> "signal" (SIGNALS jadvali, jadvalda yo'q bo'lsa `SIG<n>`)
    //  - qolgan noldan farqli kodlar -> "error"
    function explainExit(code: number, oomKilled = false): Exit {
      // TODO
      return { kind: code === 0 ? "ok" : "error" };
    }

    // Restart policy kutish vaqtlari (ms): birinchi qayta ishga tushirish 100 ms, har safar 2 baravar, 60000 ms dan oshmaydi.
    // `restarts` ta qayta ishga tushirish uchun kutishlar ro'yxatini qaytaring.
    function backoffDelaysMs(restarts: number): number[] {
      // TODO
      return Array(restarts).fill(100);
    }

    console.log(JSON.stringify([explainExit(137), explainExit(137, true), explainExit(143), explainExit(127)]));
    console.log(backoffDelaysMs(6).join(" "));
  solution: |
    type Exit = { kind: "ok" | "error" | "signal" | "oom" | "not-executable" | "not-found"; signal?: string };

    const SIGNALS: Record<number, string> = { 1: "SIGHUP", 2: "SIGINT", 6: "SIGABRT", 9: "SIGKILL", 11: "SIGSEGV", 13: "SIGPIPE", 15: "SIGTERM" };

    // Konteyner chiqish kodini tushuntiring.
    //  - oomKilled bo'lsa har doim "oom" (kod odatda 137, lekin sabab OOM)
    //  - 0 -> "ok"; 126 -> "not-executable"; 127 -> "not-found"
    //  - 129..192 oralig'idagi kod = 128 + signal raqami -> "signal" (SIGNALS jadvali, jadvalda yo'q bo'lsa `SIG<n>`)
    //  - qolgan noldan farqli kodlar -> "error"
    function explainExit(code: number, oomKilled = false): Exit {
      if (oomKilled) return { kind: "oom" };
      if (code === 0) return { kind: "ok" };
      if (code === 126) return { kind: "not-executable" };
      if (code === 127) return { kind: "not-found" };
      if (code > 128 && code <= 192) {
        const n = code - 128;
        return { kind: "signal", signal: SIGNALS[n] ?? `SIG${n}` };
      }
      return { kind: "error" };
    }

    // Restart policy kutish vaqtlari (ms): birinchi qayta ishga tushirish 100 ms, har safar 2 baravar, 60000 ms dan oshmaydi.
    // `restarts` ta qayta ishga tushirish uchun kutishlar ro'yxatini qaytaring.
    function backoffDelaysMs(restarts: number): number[] {
      const out: number[] = [];
      let d = 100;
      for (let i = 0; i < restarts; i++) {
        out.push(d);
        d = Math.min(d * 2, 60000);
      }
      return out;
    }

    console.log(JSON.stringify([explainExit(137), explainExit(137, true), explainExit(143), explainExit(127)]));
    console.log(backoffDelaysMs(6).join(" "));
  solutionNotes: |
    - Tartib muhim: `oomKilled` birinchi tekshiriladi, chunki OOM da kod ham 137 bo'ladi, lekin sabab xotira limiti, SIGKILL ni kim yuborgani emas. Faqat kodga qarab bu ikkisini ajratib bo'lmaydi: `docker inspect` dagi `OOMKilled` maydoni kerak.
    - `128 + n` qoidasi shell va container runtime'larga xos: jarayon `n`-signaldan o'lsa chiqish kodi shunday kodlanadi. `code > 128 && code <= 192` oralig'i signal raqamlarini (1-64) qamrab oladi.
    - Backoff: `d` ni 100 dan boshlab har qadamda ikkilantiring, `Math.min(d * 2, 60000)` bilan cheklang. 10 soniyadan uzoq ishlagan konteyner uchun Docker kutishni qayta 100 ms ga tushiradi: bu mashqda hisobga olinmagan (testlarda konteyner tez yiqiladi).
    - 126 va 127 signal emas: ular konteyner ishga tushishidan oldingi xatolar (fayl bajariladigan emas yoki topilmadi). Real chiqishda `docker run` bu holatda `exec: ...: no such file or directory` yoki `permission denied` deydi.
  checklist:
    - "oomKilled boshqa hamma tekshiruvdan oldin"
    - "0, 126 va 127 alohida holatlar"
    - "129-192 oralig'i 128 + signal raqami sifatida"
    - "backoff 100 ms dan ikkilanadi va 60000 ms da to'xtaydi"
---

## Muammo

Dushanba ertalab uchta narsa sodir bo'ladi. `ingest-api` javob bermayapti. `worker` `docker ps` da doim `Restarting (1)` holatida. Uchinchi servis `hog` jimgina yo'q bo'lib qolgan: logda xato yo'q, `Exited (137)`. Har bir holatda dasturchining birinchi reaksiyasi turlicha: konteynerga `docker exec` bilan kirishga urinadi (u ishlamayapti), logni `-f` bilan kuzatadi (u bo'sh), image'ni qayta yig'adi (muammo image'da emas). `ingest-api` esa distroless image'da: unda `sh` ham yo'q.

Konteyner debug tasodifiy buyruqlarni sinash emas. Har bir savolga o'z asbobi bor: konteyner hozir ishlayaptimi va nega to'xtadi, nima dedi, ichida nima bor, qancha resurs oladi, vaqt bo'yicha nima bo'ldi. Bu dars shu savollar tartibini beradi va har birini real chiqish bilan ko'rsatadi: ikkita sabab (crash loop va OOM), distroless uchun sidecar usuli va `docker stop` ning 10 soniyalik kutishi.

## Asosiy g'oya

### Tashxis tartibi

Docker CLI ham Engine API ning klienti (13-dars), shuning uchun hamma buyruq `dockerd` dagi ma'lumotni o'qiydi. Besh savol va ularning buyruqlari:

| Savol | Buyruq |
|---|---|
| Holat va sabab: ishlayaptimi, nega to'xtadi? | `docker ps -a`, `docker inspect --format '{{.State.ExitCode}} {{.State.OOMKilled}} {{.RestartCount}}'` |
| Nima dedi? | `docker logs --tail 50 -t <nom>`, `--since 10m`, `-f`; Compose: `docker compose logs <servis>` |
| Ichida nima bor? | `docker exec`, `docker top`, `docker diff`, `docker cp`; shell'siz image uchun sidecar |
| Qancha resurs oladi? | `docker stats --no-stream` (CPU, xotira/limit, PIDs) |
| Vaqt bo'yicha nima bo'ldi? | `docker events --since 10m --filter container=<nom>` |

### Holat va chiqish kodi

`docker ps -a` ustun `STATUS` da holat va oxirgi chiqish kodi: `Up 5 seconds`, `Exited (1) 3 seconds ago`, `Restarting (1) 2 seconds ago`, `(healthy)`. To'liq ma'lumot `docker inspect` da: `State.Status`, `State.ExitCode`, `State.OOMKilled`, `RestartCount`, `HostConfig.RestartPolicy`, `HostConfig.Memory`. `--format` Go shabloni bilan kerakli maydonni oladi.

Chiqish kodini o'qish qoidalari: `0` muvaffaqiyat; `1` va undan keyingi kodlar (ko'pincha 1-125) ilovaning o'zi tanlagan xato; `126` buyruq topildi, lekin bajariladigan emas; `127` buyruq topilmadi; `128 + n` jarayon `n`-signaldan o'ldi. Ko'p uchraydigan: `137` = 128 + 9 (SIGKILL), `143` = 128 + 15 (SIGTERM), `139` = 128 + 11 (SIGSEGV). Signalni kim yuborganini kod aytmaydi: 137 ni `docker kill`, `docker stop` timeout'i yoki kernel OOM killer bergan bo'lishi mumkin. OOM'ni `State.OOMKilled` va `docker events` dagi `oom` hodisasi ajratadi (Linux kursining 48 va 96-darslarida OOM va memory cgroup).

### Loglar

Docker loglarni konteyner asosiy jarayonining (PID 1) stdout va stderr oqimlaridan oladi va logging driver'ga beradi. Bu muhitda driver `json-file`, `max-size` sozlanmagan (`docker inspect` da `{"Type":"json-file","Config":{}}`): log fayli hajmi cheklanmagan, uzoq yashaydigan konteynerda diskni to'ldirishi mumkin. Shuning uchun ilova stdout'ga yozishi kerak (12-factor XI: loglar hodisalar oqimi), faylga emas. `docker logs` o'chirilgan konteynerning logini ko'rsatmaydi.

Foydali bayroqlar: `--tail N` oxirgi N qator, `--since 10m` oxirgi 10 daqiqa, `-t` har qatorga vaqt belgisi, `-f` kuzatish. Compose'da `docker compose logs --no-log-prefix --tail 5 <servis>` va bir nechta servis loglarini birlashtirib ko'rish (`docker compose logs -f`).

### Ichkariga kirish

`docker exec` ishlayotgan konteyner ichida yangi jarayon ishga tushiradi (`docker exec -it <nom> sh`). Konteyner to'xtagan yoki `Restarting` bo'lsa u ishlamaydi. `docker top` konteyner jarayonlarini host ko'rinishida (host PID'lari bilan) beradi, `docker diff` image'ga nisbatan fayl tizimi o'zgarishlarini (`A` qo'shilgan, `C` o'zgargan, `D` o'chirilgan), `docker cp` konteyner va host orasida fayl nusxalaydi (to'xtagan konteynerdan ham).

Distroless va shell'siz image'larda `exec sh` ishlamaydi: image'da `sh` yo'q. Bunda yangi konteynerni nishonning namespace'lariga ulaymiz: `--pid=container:<nom>` (nishonning PID namespace'i) va `--network=container:<nom>` (nishonning tarmoq stek'i: xuddi shu `localhost`, xuddi shu IP). Debug konteynerida kerakli asboblar (`ps`, `wget`, `curl`, `tcpdump`) bo'ladi, nishon image esa o'zgarmaydi.

## Chuqurroq: restart policy, signallar va events

**Restart backoff.** `restart: on-failure:3` yoki `unless-stopped` konteyner chiqqanda Docker uni kutish bilan qayta ishga tushiradi. Kutish 100 ms dan boshlanadi va har yiqilishdan keyin ikki baravar oshadi, 1 daqiqada to'xtaydi (moby `restartmanager`). Konteyner kamida 10 soniya ishlagan bo'lsa kutish qayta 100 ms ga tushadi. Shuning uchun darhol yiqiladigan servis avval tez-tez, keyin siyrakroq urinadi va `docker ps` da `Restarting (1)` ko'rinadi (`restart` policy bilan 29-darsda tanishgansiz).

**Stop va signal.** `docker stop` SIGTERM yuboradi va `--stop-timeout` (default 10 soniya) kutadi, keyin SIGKILL. Node.js PID 1 bo'lsa va SIGTERM handler'i yo'q bo'lsa kernel signalni yetkazmaydi, shuning uchun 10 soniya kutiladi va kod 137 bo'ladi (22-dars). Yechimlar: ilovada `process.on("SIGTERM")`, yoki `--init` (tini PID 1), yoki `exec` shaklidagi `CMD` (shell PID 1 bo'lmasligi uchun). O'lchangan natijalar pastda.

**Events.** `docker events` daemon hodisalari oqimi: konteynerlar uchun `create`, `start`, `die` (atribut `exitCode`), `kill`, `oom`, `stop`, `restart`, `health_status`, `exec_start` va boshqalar. `--since` va `--until` o'tgan davrni o'qiydi, `--filter container=... --filter event=die` aniqlaydi, `--format '{{.TimeNano}} {{.Action}}'` Go shabloni bilan chiqarishni sozlaydi. Bu o'tgan voqeani qayta tiklashning yagona usuli, chunki log SIGKILL'dan keyin yozilmaydi.

**Stats.** `docker stats` har konteyner uchun CPU, xotira (`MEM USAGE / LIMIT`), tarmoq, disk I/O va PID soni beradi. Ma'lumot cgroup hisoblagichlaridan olinadi (95-96-darslar). Limit o'rnatilmagan bo'lsa `LIMIT` hostning to'liq xotirasi bo'ladi. `--no-stream` bir marta chiqaradi.

## Misol: uchta nosozlik

Loyiha (l30): `ingest-api` distroless image'da, `worker` noto'g'ri servis nomi (`dbb`) bilan crash loop'da (`restart: on-failure:3`), `hog` har 50 ms da 10 MB xotira ushlaydi va 64 MiB limit bilan ishga tushgan (`mem_limit: 64m`).

```bash
docker compose up -d
docker compose ps -a --format 'table {{.Service}}\t{{.Status}}'
```

```text
SERVICE      STATUS
hog          Exited (137) 5 seconds ago
ingest-api   Up 5 seconds
worker       Exited (1) 3 seconds ago
```

Birinchi qarashdayoq ikkita xil holat: `worker` oddiy xato bilan (1), `hog` signal bilan (137). `worker` dan boshlaymiz.

```bash
docker compose logs worker --no-log-prefix | head -2
docker inspect l30-worker-1 --format 'exit={{.State.ExitCode}} restarts={{.RestartCount}} oom={{.State.OOMKilled}} policy={{.HostConfig.RestartPolicy.Name}}:{{.HostConfig.RestartPolicy.MaximumRetryCount}}'
```

```text
worker: connecting to db...
worker: Error: getaddrinfo ENOTFOUND dbb
exit=1 restarts=3 oom=false policy=on-failure:3
```

Sabab logda: DNS `dbb` ni topolmadi (servis nomi `db` bo'lishi kerak edi, 26-dars). `restarts=3` va policy `on-failure:3`: Docker uch marta qayta urinib to'xtadi. Log ketma-ket to'rt marta takrorlangan: bitta birinchi urinish va uchta restart. Endi `hog`:

```bash
docker logs --tail 3 l30-hog-1
docker inspect l30-hog-1 --format 'exit={{.State.ExitCode}} oom={{.State.OOMKilled}} limit={{.HostConfig.Memory}}'
docker events --since 20s --until 0s --filter container=l30-hog-1 --format '{{.Action}} exitCode={{index .Actor.Attributes "exitCode"}}'
```

```text
hog: held 30 MB
hog: held 40 MB
hog: held 50 MB
exit=137 oom=true limit=67108864
destroy exitCode=
create exitCode=
start exitCode=
oom exitCode=
die exitCode=137
```

Log 50 MB da uzildi: 60 MB dan keyin limit (67108864 bayt = 64 MiB) to'lib, kernel OOM killer SIGKILL yubordi, ilova xato yozishga ulgurmadi. `OOMKilled=true` va events'dagi `oom` (u `die` dan oldin chiqadi) buni isbotlaydi. Endi restart backoff'ni aniq o'lchaymiz: darhol yiqiladigan konteyner `--restart on-failure:6` bilan ishga tushirildi va `docker events` dagi `die` va `start` vaqtlari chop etildi:

```bash
docker run -d --name l30-loop --restart on-failure:6 node:22-alpine node -e "process.exit(1)"
docker events --since 30s --until 0s --filter container=l30-loop --filter event=die --filter event=start --format '{{.TimeNano}} {{.Action}}'
```

```text
  0.00s start
  0.32s die
  0.54s start
  0.72s die
  1.04s start
  1.22s die
  1.72s start
  1.94s die
  2.78s start
  2.95s die
  4.61s start
  4.80s die
```

(Chiqishda vaqtlar birinchi `start` ga nisbatan soniyada ko'rsatilgan.) `die` dan keyingi `start` gacha kutish: 0.22, 0.32, 0.50, 0.84, 1.66 soniya. Bu 100, 200, 400, 800 va 1600 ms ga 0.1 soniya atrofidagi konteyner yaratish xarajati qo'shilgani: ikkilanish aniq ko'rinadi. Oltita urinishdan keyin Docker to'xtadi (`restarts=6`, `status=exited`).

`ingest-api` esa distroless image'da: `sh` yo'q.

```bash
docker exec l30-ingest-api-1 sh
docker run --rm --pid=container:l30-ingest-api-1 --network=container:l30-ingest-api-1 alpine:3.22 sh -c 'ps -o pid,user,args; wget -qO- localhost:3000'
```

```text
OCI runtime exec failed: exec failed: unable to start container process: exec: "sh": executable file not found in $PATH
PID   USER     COMMAND
    1 root     /nodejs/bin/node server.js
   18 root     sh -c ps -o pid,user,args; wget -qO- localhost:3000
   25 root     ps -o pid,user,args
{"ok":true,"n":1}
```

`exec` xato berdi, sidecar esa ishladi: u nishonning PID namespace'ini ko'rdi (PID 1 `/nodejs/bin/node server.js`) va `localhost:3000` orqali uning tarmog'iga chiqdi. Qolgan buyruqlar:

```bash
docker top l30-ingest-api-1 -o pid,ppid,args
docker stats --no-stream --format 'table {{.Name}}\t{{.MemUsage}}\t{{.PIDs}}' l30-ingest-api-1
docker diff l30-ingest-api-1
docker cp l30-ingest-api-1:/app/server.js /tmp/l30/server.copy.js && wc -c /tmp/l30/server.copy.js
docker port l30-ingest-api-1
```

```text
PID                 PPID                COMMAND
29403               29364               /nodejs/bin/node server.js
NAME               MEM USAGE / LIMIT     PIDS
l30-ingest-api-1   14.54MiB / 15.71GiB   7
A /app
239 /tmp/l30/server.copy.js
3000/tcp -> 127.0.0.1:3030
```

`top` host PID'sini beradi (29403, konteyner ichida esa 1). `stats` da limit hostning to'liq xotirasi (15.71 GiB), chunki `ingest-api` ga limit qo'yilmagan. `diff` dagi `A /app` ishchi katalogning yaratilishi, `cp` esa konteynerdagi faylni olib chiqdi.

Va nihoyat, `docker stop` ning 10 soniyasi (uch variant, har biri `docker stop` vaqti va chiqish kodi):

```bash
docker run -d --name l30-t1 gcr.io/distroless/nodejs22-debian12 -e "setInterval(()=>{},1e6)"   # handler ham, init ham yo'q
docker run -d --init --name l30-t2 node:22-alpine node -e "setInterval(()=>{},1e6)"             # init
docker run -d --name l30-t3 node:22-alpine node -e "process.on('SIGTERM',()=>process.exit(0));setInterval(()=>{},1e6)"   # handler
time docker stop <nom>
```

```text
handler ham, init ham yo'q: 10.3 s, exit=137
init: 0.2 s, exit=143
handler: 0.1 s, exit=0
```

Ilova hech narsa qilmasa 10.3 soniya (default timeout) kutib SIGKILL. `--init` bilan tini SIGTERM'ni Node'ga uzatadi va u default amal bilan 143 kodi bilan chiqadi. O'z handler'i bo'lsa toza 0. Bu ko'rinish 22 va 28-darslardagi bilan bir xil.

### Laboratoriya: Engine modeli

`ops.docker.Engine` restart policy, backoff, exit kodlari va events'ni modellaydi. Model tafsilotlari: vaqt mantiqiy soat, konteynerlar ichida jarayon yo'q (xulq `app` parametri bilan beriladi: qachon chiqadi, qaysi kod bilan, SIGTERM'ni tutadimi), xotira limiti va `OOMKilled` modelda yo'q (`OOMKilled` doim `false`). Birinchi blok `worker` ssenariysi: 0.2 soniyada xato bilan chiqadi, `on-failure:3`.

```ops run
const e = new ops.docker.Engine();
e.run("node:22-alpine", { name: "l30-worker", restart: "on-failure:3", command: ["node", "crash.js"], app: { exitAfter: 0.2, exitCode: 1, logs: ["worker: connecting to db...", "worker: Error: getaddrinfo ENOTFOUND dbb"] } });
e.advance(10);
console.log(e.events().filter((l) => /die|start/.test(l)).join("\n"));
e.ps();
const i = e.inspect("l30-worker");
console.log(`exit=${i.State.ExitCode} restarts=${i.RestartCount} status=${i.State.Status}`);
console.log(e.logs("l30-worker").slice(0, 2).join("\n"));
```

```text
t=0s container start 0f6dca267b0e (name=l30-worker)
t=0.2s container die 0f6dca267b0e (name=l30-worker, exitCode=1)
t=0.3s container restart 0f6dca267b0e (name=l30-worker)
t=0.3s container start 0f6dca267b0e (name=l30-worker)
t=0.5s container die 0f6dca267b0e (name=l30-worker, exitCode=1)
t=0.7s container restart 0f6dca267b0e (name=l30-worker)
t=0.7s container start 0f6dca267b0e (name=l30-worker)
t=0.9s container die 0f6dca267b0e (name=l30-worker, exitCode=1)
t=1.3s container restart 0f6dca267b0e (name=l30-worker)
t=1.3s container start 0f6dca267b0e (name=l30-worker)
t=1.5s container die 0f6dca267b0e (name=l30-worker, exitCode=1)
CONTAINER ID   IMAGE            COMMAND           CREATED          STATUS                     PORTS   NAMES
0f6dca267b0e   node:22-alpine   "node crash.js"   10 seconds ago   Exited (1) 8 seconds ago           l30-worker
exit=1 restarts=3 status=exited
worker: connecting to db...
worker: Error: getaddrinfo ENOTFOUND dbb
```

Model real xulqni takrorlaydi: `die` va `start` oralig'i 100, 200, 400 ms (real chiqishda konteyner yaratish xarajati ham bor, modelda yo'q), uchinchi restartdan keyin `Exited (1)`, `RestartCount=3`. Endi to'xtatish: to'rt xil konfiguratsiya uchun `stop` natijasi.

```ops run
const e = new ops.docker.Engine();
const cfg: [string, any][] = [
  ["PID 1 handler'siz, init yo'q", { app: {} }],
  ["handler bor", { app: { handlesSigterm: true, shutdownSeconds: 0.3 } }],
  ["init: true", { init: true, app: {} }],
  ["shell form CMD (sh PID 1)", { app: { pid1Shell: true, handlesSigterm: true } }],
];
const rows = cfg.map(([name, o], k) => {
  e.run("ingest-api", { name: "c" + k, ...o });
  e.advance(1);
  const r = e.stop("c" + k);
  return { holat: name, exit: r.exitCode, sekund: r.seconds };
});
ops.table(rows);
```

```text
 holat                        | exit | sekund
------------------------------+------+--------
 PID 1 handler'siz, init yo'q | 137  | 10
 handler bor                  | 0    | 0.3
 init: true                   | 143  | 0.05
 shell form CMD (sh PID 1)    | 137  | 10
```

Birinchi va to'rtinchi holatlar 137 va 10 soniya: birinchisida handler yo'q, to'rtinchisida handler bor, lekin shell PID 1 bo'lgani uchun signal ilovaga yetmaydi (shell form `CMD npm start` shunday: 22-dars). `--init` bilan 143 (real: 143, 0.2 soniya), handler bilan 0 (real: 0, 0.1 soniya). Model real o'lchovlar bilan kodlar bo'yicha mos, vaqtlar esa soddalashtirilgan (0.05 va 0.3 soniya).

### Mashq: chiqish kodi va backoff

Tashxisning ikki asosiy hisobini o'zingiz yozing: chiqish kodini tushuntirish va restart kutish vaqtlari. Starter hamma xato kodini `error` deb hisoblaydi va backoff'ni doim 100 ms qiladi.

```ops run
type Exit = { kind: "ok" | "error" | "signal" | "oom" | "not-executable" | "not-found"; signal?: string };

const SIGNALS: Record<number, string> = { 1: "SIGHUP", 2: "SIGINT", 6: "SIGABRT", 9: "SIGKILL", 11: "SIGSEGV", 13: "SIGPIPE", 15: "SIGTERM" };

// Konteyner chiqish kodini tushuntiring.
//  - oomKilled bo'lsa har doim "oom" (kod odatda 137, lekin sabab OOM)
//  - 0 -> "ok"; 126 -> "not-executable"; 127 -> "not-found"
//  - 129..192 oralig'idagi kod = 128 + signal raqami -> "signal" (SIGNALS jadvali, jadvalda yo'q bo'lsa `SIG<n>`)
//  - qolgan noldan farqli kodlar -> "error"
function explainExit(code: number, oomKilled = false): Exit {
  // TODO
  return { kind: code === 0 ? "ok" : "error" };
}

// Restart policy kutish vaqtlari (ms): birinchi qayta ishga tushirish 100 ms, har safar 2 baravar, 60000 ms dan oshmaydi.
// `restarts` ta qayta ishga tushirish uchun kutishlar ro'yxatini qaytaring.
function backoffDelaysMs(restarts: number): number[] {
  // TODO
  return Array(restarts).fill(100);
}

console.log(JSON.stringify([explainExit(137), explainExit(137, true), explainExit(143), explainExit(127)]));
console.log(backoffDelaysMs(6).join(" "));
```

```ops test
check("0 - ok, 1 - ilova xatosi", () => explainExit(0).kind === "ok" && explainExit(1).kind === "error" && explainExit(2).kind === "error");
check("137 va oomKilled=false: SIGKILL signali", () => { const x = explainExit(137); return x.kind === "signal" && x.signal === "SIGKILL"; });
check("oomKilled=true bo'lsa kod 137 bo'lsa ham oom", () => explainExit(137, true).kind === "oom");
check("143 SIGTERM, 139 SIGSEGV, noma'lum 128+30 uchun SIG30", () => explainExit(143).signal === "SIGTERM" && explainExit(139).signal === "SIGSEGV" && explainExit(158).signal === "SIG30");
check("126 va 127 alohida holatlar", () => explainExit(126).kind === "not-executable" && explainExit(127).kind === "not-found");
check("backoff: 100, 200, 400 va 60000 cheklov", () => {
  const d = backoffDelaysMs(13);
  return d.slice(0, 3).join() === "100,200,400" && d[9] === 51200 && d[10] === 60000 && d[12] === 60000 && backoffDelaysMs(0).length === 0;
});
check("ops.docker.Engine modeli bilan bir xil: chiqish kodlari va backoff", () => {
  const e = new ops.docker.Engine();
  e.run("a", { name: "plain", app: {} });
  e.run("a", { name: "handler", app: { handlesSigterm: true, shutdownSeconds: 0.2 } });
  e.run("a", { name: "init", init: true, app: {} });
  e.advance(1);
  const k = (n: string) => explainExit(e.stop(n).exitCode);
  if (k("plain").signal !== "SIGKILL" || k("handler").kind !== "ok" || k("init").signal !== "SIGTERM") return false;
  const f = new ops.docker.Engine();
  f.run("a", { name: "c", restart: "always", app: { exitAfter: 0.5, exitCode: 1 } });
  const seen: number[] = [];
  let last = 0;
  for (let i = 0; i < 20000 && seen.length < 12; i++) {
    f.advance(0.05);
    const x = f.inspect("c");
    if (x.RestartCount > last) { last = x.RestartCount; seen.push(x.NextRestartDelayMs); }
  }
  return seen.join() === backoffDelaysMs(12).join();
});
```

## Qachon qo'llamaslik kerak

- **Ishlab turgan konteynerga `exec` bilan o'zgartirish kiritmang.** Konteyner qatlami vaqtinchalik: restartda hammasi yo'qoladi (10-dars). `exec` faqat tekshirish uchun; tuzatish kod, konfiguratsiya yoki image'da bo'lishi kerak.
- **Production image'ga debug asboblarini (`curl`, `bash`, `strace`) qo'shmang.** Ular hujum yuzasini va hajmni oshiradi (21-dars). Sidecar usuli (`--pid`, `--network`) image'ni o'zgartirmaydi. Kubernetes'da shunga o'xshash vosita ephemeral container (keyingi modullarda).
- **`docker stats` va `docker top` ni tarix manbai deb o'ylamang.** Ular faqat hozirgi holatni beradi. Tarix uchun events, log agregatsiya va metrikalar (observability moduli, 93-darsdan) kerak.
- **`docker logs` ga ishonib production'da qolmang.** `json-file` fayli konteyner o'chganda yo'qoladi, hajmi cheklanmagan va qidiruv yo'q. Markazlashtirilgan log tizimiga yetkazish kerak (loglar moduli).
- **Exit kodni signal manbai deb talqin qilmang.** 137 `docker kill`, stop timeout yoki OOM bo'lishi mumkin: `OOMKilled` va events bilan farqlang.
- **`--privileged` bilan debug qilmang.** U konteyner izolyatsiyasini deyarli butunlay olib tashlaydi. Namespace'larga ulanish (`--pid`, `--network`) yetarli bo'lishi kerak.

## Production'da

Lokal muhit va CI'da tashxis tartibi:

1. `docker compose ps -a` va `docker inspect --format` bilan holat, chiqish kodi, `OOMKilled`, `RestartCount`.
2. `docker compose logs --tail 100 <servis>` (va `-t` bilan vaqt) bilan ilova nima degani. CI job'i muvaffaqiyatsiz bo'lsa `docker compose logs --no-color > logs.txt` ni artifact qiling (31-dars).
3. `docker events --since 1h --filter container=<nom>` bilan hodisalar zanjiri: `oom`, `kill`, `die`, `restart`, `health_status`.
4. `docker stats --no-stream` va kerak bo'lsa `docker top` bilan resurslar; xotira limitiga yaqinlashish OOM belgisi.
5. Faqat shundan keyin `exec` yoki sidecar bilan ichkariga kirish.

Signal belgilari: tez-tez `Restarting` (crash loop), `Exited (137)` + `OOMKilled=true` (limit kichik yoki oqish), `Exited (137)` + `OOMKilled=false` (stop timeout yoki `kill`), `Exited (143)` (SIGTERM bilan chiqdi: normal stop), `127` (buyruq nomi xato), `126` (fayl bajariladigan emas: `chmod +x`, shebang). Qadamlar uchun `docker compose logs` va `docker inspect` chiqishini muammo yozuviga qo'shing: bu "mening mashinamda ishlaydi" holatini kamaytiradi.

## Xulosa

- Tartib: holat va chiqish kodi (`ps -a`, `inspect`), loglar, ichkariga kirish, resurslar, events. Konteyner yashamasa `exec` ishlamaydi: avval log va `inspect`.
- Chiqish kodi: `128 + n` signal (`137` SIGKILL, `143` SIGTERM), `126` va `127` ishga tushirish xatolari. `137` ni OOM'dan `State.OOMKilled` va `oom` hodisasi ajratadi.
- `docker logs` faqat PID 1 ning stdout va stderr'i; `json-file` hajmi cheklanmagan. Fayl log'lari ko'rinmaydi.
- Shell'siz image uchun `docker run --pid=container:<nom> --network=container:<nom> alpine sh`: image o'zgarmaydi, namespace'lar umumiy.
- Restart backoff 100 ms dan ikkilanib 60 soniyagacha o'sadi (o'lchandi: 0.22-1.66 soniya). `docker stop` handler'siz Node PID 1 uchun 10.3 soniya va 137; `--init` bilan 0.2 soniya va 143.
