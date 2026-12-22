---
n: 14
slug: hayot-sikli
title: "Konteyner hayot sikli: create, start, stop, signal va restart policy"
summary: "Konteyner holatlari (created, running, restarting, exited) va ularni o'zgartiradigan buyruqlar. `docker stop` ketma-ketligi: SIGTERM, 10 soniya, SIGKILL; nega shell-form CMD va handler'siz Node.js 137 bilan tugaydi, `--init` (tini) nimani o'zgartiradi. Restart policy'lar (`no`, `on-failure`, `always`, `unless-stopped`) va moby manbasidagi backoff: 100 ms dan 1 daqiqagacha ikki baravar, 10 soniyadan keyin reset. Healthcheck holatlari va nega `unhealthy` konteynerni Docker restart qilmaydi. Real Docker 29 da o'lchanadi, `ops.docker.Engine` modelida takrorlanadi."
duration: 55
sources:
  - id: docker-run
    note: "docker run/create: restart, init, stop-signal, stop-timeout, health-* bayroqlari"
  - id: docker-stop
    note: "docker stop: SIGTERM (yoki StopSignal), timeout'dan keyin SIGKILL; default 10 soniya"
  - id: docker-restart
    note: "Restart policy'lar: no, on-failure[:max], always, unless-stopped; qo'lda to'xtatishning ta'siri"
  - id: tini
    note: "tini: signalni bolaga uzatish va zombie'larni yig'ish, docker run --init"
quiz:
  - q: "`ingest-api` konteyneri `docker stop` dan keyin har safar roppa-rosa 10 soniya o'tgach `Exited (137)` bilan to'xtaydi. Dockerfile Debian asosidagi image'da, unda `CMD npm start` yozilgan. Eng ehtimolli sabab?"
    options:
      - "Bu normal: `docker stop` har qanday ilovada 10 soniya kutib, keyin SIGKILL yuboradi"
      - "PID 1 shell bo'ladi, SIGTERM Node.js'ga yetmaydi va timeout'dan keyin SIGKILL keladi"
      - "Node.js SIGTERM'ni qo'llamaydi, shuning uchun ilovada handler yozish ham yordam bermaydi"
      - "10 soniya ilovaning graceful shutdown vaqti, 137 esa toza chiqishning odatiy kodi"
    answer: 1
    explain: "Shell form `/bin/sh -c ...` ni PID 1 qiladi; sh signalni bolasiga uzatmaydi. Ilova handler yozilgan bo'lsa ham SIGTERM'ni olmaydi. Yechim: exec form (`CMD [\"node\", \"server.js\"]`), `exec node ...` yoki `--init`. Toza chiqish 0 yoki 143, 137 esa SIGKILL belgisi (128+9)."
  - q: "Node.js ilovasi PID 1 sifatida handler'siz ishlayapti. `docker stop` SIGTERM yuboradi. Nima bo'ladi?"
    options:
      - "Node.js default harakat bilan darhol tugaydi va konteyner 143 kodi bilan chiqadi"
      - "dockerd handler yo'qligini ko'rib, SIGTERM o'rniga SIGINT yuboradi va ilova tugaydi"
      - "Docker handler'siz jarayonni aniqlab, darhol SIGKILL yuboradi"
      - "Handler'siz signal PID 1 da e'tiborsiz qoladi, timeout'dan keyin SIGKILL (137)"
    answer: 3
    explain: "Konteynerdagi PID 1 uchun kernel handler'siz signalning default harakatini (o'ldirish) qo'llamaydi. Node.js SIGTERM uchun handler o'rnatmaydi, shuning uchun signal yo'qoladi. `--init` bilan tini PID 1 bo'ladi va signalni ilovaga uzatadi, ilova default harakat bilan 143 da o'ladi."
  - q: "`--restart on-failure:3` bilan ishga tushgan worker xato bilan chiqmoqda. Restart'lar orasidagi kechikish qanday o'zgaradi?"
    options:
      - "Har restart oldidan 1 soniyalik doimiy kechikish, 3 martadan keyin to'xtaydi"
      - "Har restart oldidan 100 ms doimiy kechikish, 3 martadan keyin to'xtaydi"
      - "100 ms'dan har safar ikki baravar oshadi, 3 restart'dan keyin to'xtaydi"
      - "1 dan 5 soniyagacha tasodifiy jitter qo'shiladi, 3 martadan keyin to'xtaydi"
    answer: 2
    explain: "moby restartmanager: dastlabki timeout 100 ms, har restart'da x2, yuqori chegara 1 daqiqa. Konteyner 10 soniya yoki undan ko'proq ishlagan bo'lsa timeout qayta 100 ms ga tushadi. `:3` maksimum restart soni."
  - q: "`docker stop` bilan to'xtatilgan konteyner `--restart always` bilan ishlagan. Docker daemon qayta ishga tushganda nima bo'ladi? `unless-stopped` bilan-chi?"
    options:
      - "Ikkalasi ham qayta ishga tushadi: daemon restarti `docker stop`ni bekor qiladi"
      - "Ikkalasi ham to'xtagancha qoladi: ikkala policy ham `docker stop`ni eslab qoladi"
      - "`always` qayta ishga tushiradi, `unless-stopped` esa to'xtagancha qoldiradi"
      - "`unless-stopped` qayta ishga tushiradi, `always` esa to'xtagancha qoldiradi"
    answer: 2
    explain: "Hujjat: qo'lda to'xtatilgan `always` konteyner daemon qayta ishga tushganda yoki qo'lda start qilinganda ishga tushadi; `unless-stopped` esa qo'lda to'xtatilsa daemon restartidan keyin ham ishga tushmaydi. Ikkalasi ham `docker stop` dan keyin darhol qayta ishga tushmaydi."
  - q: "Konteyner `--health-cmd` bilan sozlangan va `docker ps` da `(unhealthy)` ko'rsatyapti. Restart policy `always`. Docker nima qiladi?"
    options:
      - "Hech narsa: holat belgilanadi, restart policy esa exit'ga javob beradi"
      - "Konteynerni darhol restart qiladi: `always` unhealthy holatni ham qamraydi"
      - "Konteynerni to'xtatib, exit kod 1 beradi, keyin policy uni ko'taradi"
      - "Konteyner portiga trafik yuborishni to'xtatib, boshqa replica'ga yo'naltiradi"
    answer: 0
    explain: "Docker Engine healthcheck natijasini faqat holat va event sifatida saqlaydi (`health_status: unhealthy`). Restart yoki traffic qarorini orkestrator qabul qiladi (Kubernetes liveness/readiness, 54-dars). Real o'lchovda ham `State.Status` running, `RestartCount` 0 qoldi."
  - q: "`docker rm -f` va `docker stop` + `docker rm` o'rtasidagi farq production'da nimaga olib keladi?"
    options:
      - "Farq yo'q: ikkalasi ham SIGTERM yuborib, timeout kutib, keyin o'chiradi"
      - "`stop` + `rm` image'ni ham olib tashlaydi, `rm -f` esa uni diskda qoldiradi"
      - "`rm -f` volume'larni ham o'chiradi, `stop` + `rm` esa ularni saqlab qoladi"
      - "`rm -f` SIGKILL yuboradi: graceful shutdown bo'lmaydi, ulanishlar uziladi"
    answer: 3
    explain: "`docker rm -f` ishlab turgan konteynerni SIGKILL bilan o'ldiradi. Toza yopish uchun avval `docker stop` (SIGTERM, timeout), keyin `docker rm`. Volume'lar `rm` bilan o'chmaydi (anonim volume'lar faqat `-v` bilan, 16-dars)."
task:
  title: "Restart backoff jadvalini hisoblash"
  prompt: |
    `restartDelays(runSeconds)` funksiyasini yozing: konteyner ketma-ket ishga tushib, har safar `runSeconds[i]` soniya ishlab xato bilan chiqadi (restart policy `always` yoki `on-failure`). Funksiya har chiqishdan keyingi restart kechikishini (millisekund) qaytaradi.

    moby `restartmanager` qoidalari: kechikish dastlab 100 ms. Har keyingi chiqishda kechikish ikki baravar oshadi, lekin 60000 ms (1 daqiqa) dan oshmaydi. Agar konteyner 10 soniya yoki undan ko'proq ishlagan bo'lsa, kechikish qayta 100 ms dan boshlanadi.

    Starter doim 100 ms qaytaradi. Testlar oddiy ketma-ketlikni, 10 soniyalik reset'ni, 1 daqiqalik chegarani va `ops.docker.Engine` natijasi bilan mosligini tekshiradi.
  lang: ts
  starter: |
    // Har chiqishdan keyingi restart kechikishi (ms).
    function restartDelays(runSeconds: number[]): number[] {
      // TODO: backoff (x2, chegara 60000) va 10 soniyadan keyin reset
      return runSeconds.map(() => 100);
    }

    console.log(restartDelays([1, 1, 1, 1, 1]).join(", "));
    console.log(restartDelays([1, 1, 12, 1]).join(", "));
  solution: |
    // Har chiqishdan keyingi restart kechikishi (ms).
    function restartDelays(runSeconds: number[]): number[] {
      let timeout = 0;
      const out: number[] = [];
      for (const ran of runSeconds) {
        if (ran >= 10) timeout = 0;
        if (timeout === 0) timeout = 100;
        else if (timeout < 60000) timeout *= 2;
        if (timeout > 60000) timeout = 60000;
        out.push(timeout);
      }
      return out;
    }

    console.log(restartDelays([1, 1, 1, 1, 1]).join(", "));
    console.log(restartDelays([1, 1, 12, 1]).join(", "));
  solutionNotes: |
    - Holat bitta o'zgaruvchi: joriy `timeout`. 0 "hali kechikish yo'q" degani, birinchi xatodan keyin 100 ms.
    - 10 soniyalik reset tekshiruvi kechikishni hisoblashdan oldin qilinadi: uzoq ishlagan konteyner "sog'lom" hisoblanadi va backoff boshidan boshlanadi.
    - Chegara ikki marta qo'llanadi: `timeout < 60000` bo'lsa ikki baravar oshiriladi, keyin 60000 dan oshsa kesiladi (51200 * 2 = 102400 -> 60000).
    - `on-failure:N` da N restart'dan keyin policy to'xtaydi, lekin kechikish formulasi o'zgarmaydi.
  checklist:
    - "Birinchi kechikish 100 ms, keyingilari ikki baravar"
    - "Chegara 60000 ms"
    - "10 soniya yoki ko'proq ishlagan konteyner backoff'ni 100 ms ga qaytaradi"
    - "Reset tekshiruvi kechikish oshirishdan oldin bajariladi"
---

## Muammo

Production'da `ingest-api` ni yangilash paytida eski konteyner `docker stop` dan keyin har safar roppa-rosa 10 soniya "osilib" turadi, so'ng `Exited (137)` bilan o'ladi. Shu 10 soniya ichida yangi so'rovlar rad etiladi, ochiq ulanishlar uziladi va navbatdan olingan, lekin tugallanmagan xabarlar yo'qoladi. Boshqa holat: `worker` bazaga ulana olmay yiqiladi, `--restart always` esa uni sekundiga bir necha marta qayta ishga tushirib log'ni to'ldiradi. Uchinchisi: konteyner `unhealthy`, lekin hech kim restart qilmaydi va trafik unga kelaveradi.

Bularning hammasi konteynerning holat mashinasi va uni boshqaradigan signallar bilan bog'liq. Linux kursining 57 va 59-darslarida signal va graceful shutdown jarayon darajasida o'rganilgan, 20-darsda PID 1 va zombie jarayonlar ko'rilgan. Bu darsda shu mexanizmlar Docker buyruqlariga qanday bog'lanishi va nimani o'lchash kerakligi ko'rsatiladi.

## Asosiy g'oya

### Holatlar va o'tishlar

Konteyner `docker create` bilan yaratiladi (holat `created`), `docker start` bilan ishga tushadi (`running`). `docker run` shu ikkisini birlashtiradi. Jarayon chiqqanda holat `exited` bo'ladi va exit kod saqlanadi. Restart policy qayta ishga tushirishni belgilasa, oraliq `restarting` holati bo'ladi. `docker rm` konteynerni butunlay olib tashlaydi (yozish layer'i bilan).

```mermaid
stateDiagram-v2
    [*] --> created: docker create
    created --> running: docker start
    running --> exited: jarayon chiqdi / docker stop / docker kill
    exited --> running: docker start
    exited --> restarting: restart policy
    restarting --> running: backoff tugadi
    exited --> [*]: docker rm
```

Hodisalar (`docker events`) shu o'tishlarni yozadi: `create`, `start`, `kill`, `die` (exit kod bilan), `stop`, `restart`, `destroy`. Incident paytida "konteyner nega o'ldi" savoliga ular javob beradi.

### docker stop ketma-ketligi

`docker stop` konteynerning asosiy jarayoniga (PID 1) stop signalini yuboradi: default `SIGTERM`, Dockerfile'dagi `STOPSIGNAL` yoki `--stop-signal` bilan o'zgartiriladi. Keyin timeout kutadi: default 10 soniya, `-t` yoki `--stop-timeout` bilan o'zgartiriladi. Jarayon shu vaqtda chiqmasa, `SIGKILL` yuboriladi (exit kod 137 = 128 + 9). `docker kill` esa default'da darhol SIGKILL yuboradi.

Muhim nuqta: signal PID 1 ga yetib borishi va PID 1 uni qayta ishlashi kerak. Konteyner PID namespace'ida PID 1 maxsus: kernel handler o'rnatilmagan signal uchun default harakatni (jarayonni o'ldirish) qo'llamaydi. Shu sababli handler'siz Node.js PID 1 bo'lsa, SIGTERM yo'qoladi va jarayon timeout'gacha ishlaydi (Linux kursi, 20-dars).

Ikkinchi tuzoq: shell form. `CMD npm start` yoki `CMD node server.js` (massivsiz yozuv) Docker'da `/bin/sh -c "node server.js"` bo'ladi, PID 1 esa `sh`. Shell signalni bolasiga uzatmaydi, shuning uchun handler yozilgan ilova ham SIGTERM'ni ko'rmaydi. Exec form (`CMD ["node", "server.js"]`) ilovani to'g'ridan-to'g'ri PID 1 qiladi (22-darsda Node.js image uchun batafsil). Uchinchi yo'l: `docker run --init` (Compose'da `init: true`) tini'ni PID 1 qiladi: u signallarni bolaga uzatadi va yetim jarayonlarni `wait` qiladi.

### Restart policy

| Policy | Qachon qayta ishga tushadi |
|---|---|
| `no` (default) | hech qachon |
| `on-failure[:N]` | exit kod nolga teng bo'lmasa, ko'pi bilan N marta; daemon restartida emas |
| `always` | har qanday chiqishda; qo'lda to'xtatilsa daemon restartida yoki qo'lda start'da qaytadi |
| `unless-stopped` | `always` kabi, lekin qo'lda to'xtatilgan bo'lsa daemon restartidan keyin ham qaytmaydi |

Restart orasidagi kechikish moby manbasida (`restartmanager`): dastlab 100 ms, har restart'da ikki baravar, yuqori chegara 1 daqiqa. Agar konteyner 10 soniya yoki undan ko'proq ishlagan bo'lsa, kechikish yana 100 ms dan boshlanadi. Qo'lda `docker stop` qilingan konteynerni policy qayta ishga tushirmaydi (aks holda to'xtatib bo'lmas edi).

### Healthcheck

`--health-cmd` (yoki Dockerfile'dagi `HEALTHCHECK`) konteyner ichida buyruqni davriy bajaradi. Holatlar: `starting` (start period ichida), `healthy`, `unhealthy` (ketma-ket `--health-retries` ta xato). Docker Engine buni `docker ps` da va `health_status` event'ida ko'rsatadi, lekin konteynerni o'zi restart qilmaydi. Restart va trafik qarorini orkestrator qabul qiladi (Kubernetes'da liveness va readiness probe'lari, 54-dars). Compose'da `depends_on: condition: service_healthy` shu holatdan foydalanadi (27-dars).

## Chuqurroq: signal yo'li va exit kodlari

Exit kodlar: `0` muvaffaqiyat, `1-125` ilovaning o'z kodi, `126` ijro etib bo'lmaydi, `127` buyruq topilmadi, `128+N` N signalidan o'lim: `137` (SIGKILL, ko'pincha timeout yoki OOM killer, Linux kursi 48 va 96-darslar), `143` (SIGTERM bilan o'lim, ilova handler o'rnatmagan). `143` ni "toza chiqish" deb hisoblash noto'g'ri emas: ilova signalni oldi, lekin tozalash qilmadi. Handler yozilgan ilova odatda `0` bilan chiqadi.

Signal yo'li to'rt xil. (1) Exec form, handler bor: SIGTERM ilovaga yetadi, ilova tugatadi, exit 0, `docker stop` tez qaytadi. (2) Exec form, handler yo'q: signal PID 1 da yo'qoladi, timeout, 137. (3) Shell form: `sh` PID 1, signal uzatilmaydi, timeout, 137. Eslatma: ba'zi shell'lar (Alpine'dagi busybox ash, bash) `sh -c "bitta buyruq"` ni avtomatik `exec` qiladi, Debian'dagi dash esa yo'q, shuning uchun bu holat base image'ga bog'liq (22-dars); ishonchli yo'l exec form. (4) `--init`: tini PID 1, SIGTERM ilovaga uzatiladi; handler bo'lsa 0, bo'lmasa default harakat bilan 143.

`docker stop` va daemon API: stop `POST /containers/{id}/stop?t=N`. Timeout'ni ilovaning haqiqiy shutdown vaqtiga moslash kerak: 30 soniyalik shutdown talab qiladigan servisga 10 soniyalik default yetmaydi (Kubernetes'da bu `terminationGracePeriodSeconds`, 55-dars).

Restart policy va 10 soniya: hujjat "policy faqat konteyner kamida 10 soniya ishlagandan keyin kuchga kiradi" deb yozadi. Real o'lchovda (pastda) 0,1 soniya yashaydigan konteyner ham darhol restart qilindi. Manbada ham minimal ish vaqti tekshiruvi yo'q: 10 soniya faqat backoff'ni qayta 100 ms ga tushirish uchun ishlatiladi. Shuning uchun darsda manba va o'lchovga tayanamiz.

## Misol: stop, restart va healthcheck

Avval real Docker 29.9.3. To'rt konteyner: handler'li exec form, handler'siz exec form, shell form (`sh -c "node ...; echo bitdi"`, shell oxirgi buyruq uchun exec qila olmasligi uchun) va `--init` bilan handler'siz. Hammasi `docker stop -t 3` bilan to'xtatiladi:

```bash
APP="process.on('SIGTERM',()=>{console.log('SIGTERM alindi');process.exit(0)});setInterval(()=>{},1000)"
NOH="setInterval(()=>{},1000)"
docker run -d --name l14-exec node:22-alpine node -e "$APP"
docker run -d --name l14-shell node:22-alpine sh -c "node -e \"$APP\"; echo bitdi"
docker run -d --name l14-noh node:22-alpine node -e "$NOH"
docker run -d --init --name l14-init node:22-alpine node -e "$NOH"
for n in l14-exec l14-shell l14-noh l14-init; do
  s=$(date +%s.%N); docker stop -t 3 $n >/dev/null; e=$(date +%s.%N)
  printf "%-10s exit=%s  stop=%.1fs\n" $n $(docker inspect -f '{{.State.ExitCode}}' $n) $(echo "$e - $s" | bc)
done
```

```text
l14-exec   exit=0  stop=0.3s
l14-shell  exit=137  stop=3.2s
l14-noh    exit=137  stop=3.2s
l14-init   exit=143  stop=0.1s
```

Natija nazariyaga mos: handler'li exec form 0.3 s da toza chiqdi, shell form va handler'siz ilova timeout'ni (3 s) to'liq kutib SIGKILL (137) oldi, `--init` bilan handler'siz ilova darhol 143 bilan tugadi. Production'da timeout 10 s: har shunday deploy 10 soniya yo'qotadi.

Xuddi shu to'rt holat `ops.docker.Engine` modelida (mantiqiy soat bilan). Model `-t 3` ni `time: 3` bilan beradi:

```ops run
const e = new ops.docker.Engine();
const cases: [string, any][] = [
  ["exec-handler", { app: { handlesSigterm: true, shutdownSeconds: 0.3 } }],
  ["exec-nohandler", { app: {} }],
  ["shell-form", { app: { pid1Shell: true, handlesSigterm: true } }],
  ["init-nohandler", { init: true, app: {} }],
  ["init-handler", { init: true, app: { handlesSigterm: true, shutdownSeconds: 0.3 } }],
];
for (const [n, o] of cases) e.run("ingest-api:1", { name: n, ...o });
e.advance(2);
const rows = cases.map(([n]) => { const r = e.stop(n, { time: 3 }); return { konteyner: n, exit: r.exitCode, sekund: r.seconds }; });
ops.table(rows);
console.log(e.events().filter((l) => l.includes("exec-nohandler")).join("\n"));
```

```text
 konteyner      | exit | sekund
----------------+------+--------
 exec-handler   | 0    | 0.3
 exec-nohandler | 137  | 3
 shell-form     | 137  | 3
 init-nohandler | 143  | 0.05
 init-handler   | 0    | 0.3
t=0s container create c292181d9a25 (name=exec-nohandler)
t=0s container start c292181d9a25 (name=exec-nohandler)
t=2.3s container kill c292181d9a25 (name=exec-nohandler, signal=15)
t=5.3s container kill c292181d9a25 (name=exec-nohandler, signal=9)
t=5.3s container die c292181d9a25 (name=exec-nohandler, exitCode=137)
t=5.3s container stop c292181d9a25 (name=exec-nohandler)
```

Hodisalar ketma-ketligi `docker events` ga o'xshaydi: `kill signal=15`, timeout'dan keyin `kill signal=9`, keyin `die exitCode=137` va `stop`. Model shell form'da handler'li ilova ham signalni ololmaydi deb hisoblaydi (klassik holat); real tizimda shell'ning `exec` qilishi bunga ta'sir qilishi mumkin, shuning uchun darsdagi real o'lchovda shell shunga o'xshash ikki buyruqdan foydalandi.

Endi restart policy. Real Docker'da `--restart on-failure:5` bilan darhol xato bilan chiqadigan konteyner. `docker events` dagi `TimeNano` farqlari (ms) `die` dan keyingi `start` gacha kechikishni ko'rsatadi:

```bash
S=$(date -u +%Y-%m-%dT%H:%M:%S.%N)
docker run -d --name l14-crash --restart on-failure:5 alpine:3.22 sh -c 'exit 1'
sleep 8
docker events --since "$S" --until "$(date -u +%Y-%m-%dT%H:%M:%S.%N)" --filter container=l14-crash \
  --filter event=start --filter event=die --format '{{.TimeNano}} {{.Action}}' | awk 'BEGIN{p=0}{ if(p) printf "%s +%d ms\n",$2,($1-p)/1e6; else printf "%s t0\n",$2; p=$1}'
docker inspect -f 'restarts={{.RestartCount}} status={{.State.Status}}' l14-crash
```

```text
start t0
die +98 ms
start +186 ms
die +110 ms
start +204 ms
die +95 ms
start +450 ms
die +114 ms
start +922 ms
die +146 ms
start +1639 ms
die +98 ms
restarts=5 status=exited
```

`start` dan `die` gacha ~100 ms konteynerning o'zi ishlagan vaqt. `die` dan keyingi `start` gacha: 186, 204, 450, 922, 1639 ms. Bu 100, 200, 400, 800, 1600 ms backoff'ga konteyner ishga tushirish xarajati qo'shilgan; ikki baravar oshish uchinchi restart'dan boshlab aniq ko'rinadi, birinchi ikkitasida o'lchov shovqini bor. Beshta restart'dan keyin policy to'xtadi (`status=exited`). Bu 0,1 soniyalik konteynerni ham restart qildi, ya'ni hujjatdagi "10 soniyadan keyin kuchga kiradi" ta'rifi shu versiyada kuzatilmadi.

`unless-stopped` va qo'lda to'xtatish: 1 soniyada chiqadigan konteyner ikki marta restart bo'ldi, `docker stop` dan keyin esa `status=exited` qoldi va restart soni oshmadi:

```text
always: status=running restarts=2
after stop: status=exited restarts=2
```

Model bilan backoff ketma-ketligi, `on-failure:3` va 10 soniyalik reset:

```ops run
const e = new ops.docker.Engine();
e.run("worker:1", { name: "crash", restart: "always", app: { exitAfter: 0.1, exitCode: 1 } });
let last = 0;
const delays: number[] = [];
for (let i = 0; i < 4000 && delays.length < 12; i++) {
  e.advance(0.05);
  const c = e.inspect("crash");
  if (c.State.Status === "restarting" && c.RestartCount !== last) { last = c.RestartCount; delays.push(c.NextRestartDelayMs); }
}
console.log("kechikishlar (ms):", delays.join(", "));
const n = new ops.docker.Engine();
n.run("worker:1", { name: "once", restart: "on-failure:3", app: { exitAfter: 0.1, exitCode: 1 } });
n.advance(30);
console.log("on-failure:3 ->", n.inspect("once").State.Status, "RestartCount", n.inspect("once").RestartCount);
n.run("worker:1", { name: "ok", restart: "on-failure", app: { exitAfter: 0.1, exitCode: 0 } });
n.advance(5);
console.log("on-failure, exit 0 ->", n.inspect("ok").State.Status, "RestartCount", n.inspect("ok").RestartCount);
const s = new ops.docker.Engine();
s.run("worker:1", { name: "stable", restart: "always", app: { exitAfter: 15, exitCode: 0 } });
s.advance(15.05);
console.log("15 s ishlagan, keyingi kechikish:", s.inspect("stable").NextRestartDelayMs, "ms");
s.stop("stable");
console.log("docker stop dan keyin:", s.inspect("stable").State.Status);
```

```text
kechikishlar (ms): 100, 200, 400, 800, 1600, 3200, 6400, 12800, 25600, 51200, 60000, 60000
on-failure:3 -> exited RestartCount 3
on-failure, exit 0 -> exited RestartCount 0
15 s ishlagan, keyingi kechikish: 100 ms
docker stop dan keyin: exited
```

Kechikish 100 ms dan 51200 ms gacha ikki baravar o'sadi va 60000 ms da to'xtaydi: shu sababli doimiy yiqilayotgan worker avvaliga sekundiga bir necha marta, keyin daqiqada bir marta urinadi. `on-failure:3` uchta restart'dan keyin to'xtadi, exit kodi 0 bo'lgan konteyner `on-failure` bilan umuman restart qilinmadi. 15 soniya ishlagan konteyner uchun kechikish yana 100 ms.

Healthcheck real Docker'da. Konteyner 5 soniya `/tmp/ok` faylini ushlab turadi, keyin o'chiradi. `--health-interval 1s --health-retries 2 --health-start-period 2s`:

```bash
docker run -d --name l14-health --health-cmd 'test -f /tmp/ok' --health-interval 1s --health-retries 2 \
  --health-start-period 2s alpine:3.22 sh -c 'touch /tmp/ok; sleep 5; rm /tmp/ok; sleep 300'
docker inspect -f '{{.State.Status}} health={{.State.Health.Status}} failing={{.State.Health.FailingStreak}} restarts={{.RestartCount}}' l14-health
```

```text
1s running health=starting failing=0 restarts=0
3s running health=healthy failing=0 restarts=0
6s running health=healthy failing=0 restarts=0
7s running health=healthy failing=1 restarts=0
8s running health=unhealthy failing=2 restarts=0
11s running health=unhealthy failing=5 restarts=0
```

Fayl o'chirilgandan keyin birinchi xatoda `healthy` saqlandi (1 ta xato, retries 2), ikkinchisidan keyin `unhealthy`. Muhim: `State.Status` doim `running`, `RestartCount` 0. Events: `create`, `start`, `health_status: healthy`, `health_status: unhealthy`. Docker unhealthy konteynerga hech narsa qilmadi. (`ops.docker.Engine` modeli healthcheck'ni qo'llamaydi: bu holatni compose modeli `depends_on` bilan ko'rsatadi, 27-dars.)

### Mashq: restart backoff jadvali

Starter doim 100 ms qaytaradi va 10 soniyalik qoidani bilmaydi.

```ops run
// Har chiqishdan keyingi restart kechikishi (ms).
function restartDelays(runSeconds: number[]): number[] {
  // TODO: backoff (x2, chegara 60000) va 10 soniyadan keyin reset
  return runSeconds.map(() => 100);
}

console.log(restartDelays([1, 1, 1, 1, 1]).join(", "));
console.log(restartDelays([1, 1, 12, 1]).join(", "));
```

```ops test
check("1 soniyalik chiqishlar: 100, 200, 400, 800", () => restartDelays([1, 1, 1, 1]).join() === "100,200,400,800");
check("12 soniya ishlagan konteyner backoff'ni qaytaradi", () => restartDelays([1, 1, 12, 1]).join() === "100,200,100,200");
check("chegara 60000 ms", () => { const d = restartDelays(Array(14).fill(2)); return d[9] === 51200 && d[10] === 60000 && d[13] === 60000; });
check("birinchi chiqish ham 10 soniya bo'lsa 100", () => restartDelays([10, 3, 3]).join() === "100,200,400");
check("Engine bilan mos", () => {
  const e = new ops.docker.Engine();
  e.run("w:1", { name: "x", restart: "always", app: { exitAfter: 0.1, exitCode: 1 } });
  const got: number[] = [];
  let last = 0;
  for (let i = 0; i < 400 && got.length < 7; i++) {
    e.advance(0.05);
    const c = e.inspect("x");
    if (c.State.Status === "restarting" && c.RestartCount !== last) { last = c.RestartCount; got.push(c.NextRestartDelayMs); }
  }
  return restartDelays(got.map(() => 0.1)).join() === got.join();
});
```

## Qachon qo'llamaslik kerak

- **`restart: always` xatolarni yashirmaydi, faqat takrorlaydi.** Konfiguratsiya xatosi bilan yiqiladigan servis (noto'g'ri `DATABASE_URL`) minglab marta restart bo'ladi. `on-failure:N` yoki orkestratorning backoff'i (Kubernetes `CrashLoopBackOff`, 50-dars) ko'proq signal beradi.
- **`-t` ni ko'paytirish muammoni hal qilmaydi.** Handler yo'q yoki shell form bo'lsa, timeout oshirilsa faqat kutish oshadi. Avval signal ilovaga yetishini ta'minlang (exec form yoki `--init`), keyin vaqtni sozlang.
- **`docker kill` va `rm -f` normal to'xtatish emas.** Ular SIGKILL yuboradi: tranzaksiyalar, ochiq fayl yozuvlari va navbatdagi xabarlar uzilishi mumkin. Deploy skriptlarida `docker stop`.
- **Docker healthcheck orkestrator o'rnini bosmaydi.** Bitta hostda `unhealthy` konteynerni qayta ishga tushirish uchun alohida mexanizm (watchdog, Compose + tashqi skript) kerak. Kubernetes'da bu probe'lar.
- **`--init` har doim kerak emas.** Ilova o'zi signallarni to'g'ri qayta ishlasa va bola jarayon yaratmasa, tini ortiqcha. U bola jarayonlari bor yoki signal ishlashi ishonchsiz bo'lgan holatda foydali (22-dars).

## Production'da

- Deploy paytida to'xtatish vaqtini o'lchang: `time docker stop <konteyner>`. 10 soniyaga yaqin natija va exit kod `137` signalning ilovaga yetmayotganini bildiradi.
- Chiqish sababini ko'ring: `docker inspect -f '{{.State.ExitCode}} {{.State.OOMKilled}}' <konteyner>`: `137` va `OOMKilled=true` xotira limiti, faqat `137` bo'lsa timeout.
- `docker events --filter type=container` yoki log tizimida `die` va `health_status` hodisalarini kuzating. Restart sikli: `RestartCount` o'sishi va `Restarting (1) ...` holati `docker ps` da.
- Dockerfile'da exec form va kerak bo'lsa `STOPSIGNAL`; ilovada SIGTERM handler (yangi so'rovlarni qabul qilishni to'xtatish, ochiq ulanishlarni yopish, 55-darsda to'liq). `--stop-timeout` ilovaning real shutdown vaqtidan ko'p bo'lsin.
- Servis uchun `restart: unless-stopped` (yoki orkestrator); `always` faqat daemon restartidan keyin qo'lda to'xtatilgan konteyner ham qaytishi kerak bo'lsa.

Tozalash (bu dars uchun): `docker rm -f l14-exec l14-shell l14-noh l14-init l14-crash l14-always l14-health`.

## Xulosa

- Konteyner holatlari: created, running, exited (va restart policy bilan restarting); `docker events` har o'tishni yozadi.
- `docker stop` stop signalini (default SIGTERM) PID 1 ga yuboradi va 10 soniyadan keyin SIGKILL (137) yuboradi. Shell form, handler'siz ilova yoki signalni uzatmaydigan PID 1 har stop'ni to'liq timeout'ga cho'zadi.
- Exec form va `--init` signalni ilovaga yetkazadi; exit kodlari: 0 toza, 143 SIGTERM'dan, 137 SIGKILL'dan.
- Restart backoff moby manbasida: 100 ms dan ikki baravar, 1 daqiqagacha, 10 soniya ishlagandan keyin reset; `on-failure:N` sonni cheklaydi, qo'lda `docker stop` policy'ni to'xtatadi.
- Healthcheck faqat holatni belgilaydi (`starting`, `healthy`, `unhealthy`); Docker Engine konteynerni restart qilmaydi, bu qaror orkestratorda.
