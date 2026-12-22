---
n: 13
slug: docker-arxitekturasi
title: "Docker arxitekturasi: CLI, dockerd, containerd va BuildKit"
summary: "`docker run` bosilganda nima ishlaydi: `docker` CLI faqat REST API mijozi, `dockerd` daemon ob'ektlarni boshqaradi, containerd image va konteyner hayotini yuritadi, containerd-shim har konteyner uchun jarayon ushlab turadi, runc esa namespace va cgroup'larni yaratib chiqadi. `/var/run/docker.sock` orqali API'ni qo'lda chaqirish, jarayonlar daraxti, containerd image store (Docker 29 default'i), live-restore va BuildKit'ning parallel build graph'i real Docker 29 da va `ops.docker.build` modelida isbotlanadi."
duration: 55
sources:
  - id: docker-overview
    note: "Docker arxitekturasi: client, daemon, registry, object'lar"
  - id: docker-engine
    note: "Docker Engine: daemon, API, live-restore, containerd image store sahifalari"
  - id: buildkit
    note: "BuildKit: LLB, parallel solver, ishlatilmaydigan stage'larni o'tkazib yuborish"
  - id: containerd
    note: "containerd: image, snapshot, task va shim tushunchalari"
quiz:
  - q: "`docker ps` ishlaganda `Cannot connect to the Docker daemon at unix:///var/run/docker.sock. Is the docker daemon running?` chiqdi. Nima bo'lyapti?"
    options:
      - "CLI image'larni o'zi boshqaradi, hozir registry bilan aloqasi uzilgan"
      - "CLI unix socket orqali dockerd'ning API'siga ulana olmadi"
      - "containerd to'xtagan, CLI esa `ps` uchun unga to'g'ridan-to'g'ri ulanadi"
      - "runc o'chirilgan, shuning uchun CLI ishlayotgan konteynerlarni sanay olmaydi"
    answer: 1
    explain: "docker CLI konteyner yaratmaydi, u dockerd'ning REST API'siga so'rov yuboradi (odatda unix socket). Xato aynan shu ulanish haqida: daemon ishlamasa, socket fayli bo'lmasa yoki foydalanuvchi docker guruhida bo'lmasa shunday bo'ladi."
  - q: "Bir konteyner ishlab turibdi. Uning asosiy jarayonining ota jarayoni (PPID) kim?"
    options:
      - "dockerd: u konteynerni yaratgan va jarayonning ota jarayoni bo'lib qoladi"
      - "runc: u konteynerni ishga tushirgan va u to'xtaguncha yonida kutib turadi"
      - "docker CLI: `docker run` buyrug'ini bergan jarayon ota bo'lib qoladi"
      - "`containerd-shim`: runc chiqib ketadi, konteyner jarayoni shim'da qoladi"
    answer: 3
    explain: "runc konteynerni yaratib chiqib ketadi. Konteyner jarayoni shim'ning bolasi bo'lib qoladi, shim esa containerd'ning bolasi emas, init'ga qayta ota-ona qilingan. Shu sababli shim exit kodi va stdio'ni ushlab turadi, daemon qayta ishga tushishi esa (live-restore bilan) konteynerni o'ldirmaydi."
  - q: "`docker build` da Dockerfile'ning uchinchi stage'i (`lint`) hech qaysi stage tomonidan ishlatilmaydi, ichida `RUN sleep 100` bor. BuildKit bilan build qancha davom etadi?"
    options:
      - "100 soniyadan ko'p: hamma stage'lar ketma-ket bajariladi"
      - "100 soniya: BuildKit eng uzun stage'ni kutadi"
      - "Final image'ga bog'liq stage'lar yo'li bo'yicha eng uzun zanjir: `lint` umuman bajarilmaydi"
      - "Faqat oxirgi stage bajariladi, `COPY --from` esa avvalgi stage'larni qayta ishga tushirmaydi"
    answer: 2
    explain: "BuildKit LLB graf tuzadi va faqat target'ga erishiladigan tugunlarni hisoblaydi; bog'liq bo'lmagan stage'lar parallel ishlaydi, ishlatilmaydiganlari o'tkazib yuboriladi. Eski builder hammasini ketma-ket bajarardi."
  - q: "Docker 29 da toza o'rnatilgan serverda `docker info` `Storage Driver: overlayfs` va `driver-type: io.containerd.snapshotter.v1` ko'rsatyapti. Bu nimani bildiradi?"
    options:
      - "Image'lar containerd image store'da saqlanadi, overlay2 graph driver emas"
      - "Docker containerd'siz ishlayapti, image va layer'larni dockerd'ning o'zi boshqaradi"
      - "Server Docker 20'dan yangilangan va eski overlay2 graph driver saqlanib qolgan"
      - "Konteynerlar overlayfs mount'i o'rniga layer kataloglariga bind mount bilan ishlaydi"
    answer: 0
    explain: "Docker 29.0 dan boshlab toza o'rnatishda containerd image store default. Yangilangan o'rnatishlar overlay2 graph driver'da qoladi, ularda `Storage Driver: overlay2` ko'rinadi. containerd store multi-platform image va attestation'lar (index) bilan ishlashga imkon beradi."
  - q: "Docker daemon yangilash uchun qayta ishga tushirilmoqda, `live-restore` yoqilmagan. Ishlab turgan konteynerlarga nima bo'ladi?"
    options:
      - "Ishlashda davom etadi: shim ostida turgani uchun daemon ularga buyruq bera olmaydi"
      - "Pause holatiga o'tadi va daemon qaytgach to'xtagan joyidan davom etadi"
      - "Default holatda daemon to'xtaganda ishlab turgan konteynerlar ham birga to'xtatiladi"
      - "Restart policy'si `no` bo'lganlar to'xtatiladi, qolganlari ishlayveradi"
    answer: 2
    explain: "Docker hujjatiga ko'ra default'da daemon to'xtaganda ishlab turgan konteynerlar ham to'xtatiladi. daemon.json dagi `live-restore: true` shuni o'zgartiradi. Shim jarayoni bor bo'lishi bu default'ni o'zgartirmaydi: to'xtatishni daemon o'zi buyuradi."
  - q: "CI'da `docker build` har safar 40 soniya ketadi, ikkita mustaqil stage (`deps` 15 s, `assets` 12 s) bor, final stage ikkalasidan `COPY --from` qiladi. Build qancha davom etishi kerak?"
    options:
      - "27 s va qo'shimcha: stage'lar Dockerfile'da yozilgan tartibda ketma-ket ketadi"
      - "15 s va biroz qo'shimcha: mustaqil stage'lar parallel ishlaydi, eng uzuni hal qiladi"
      - "12 s va biroz qo'shimcha: final stage birinchi tugagan stage bilan davom etadi"
      - "30 s atrofida: parallel ishlaganda har ikki stage taxminan ikki baravar sekinlashadi"
    answer: 1
    explain: "Wall time eng uzun bog'liqlik zanjiriga teng: max(15, 12) + final stage. Agar CI'da 27 s ko'rilsa, builder BuildKit emas (eski builder) yoki stage'lar bir-biriga bog'langan."
task:
  title: "BuildKit graf: build vaqtini hisoblash"
  prompt: |
    `buildTime(stages, target)` funksiyasini yozing: Dockerfile stage'larini graf deb olib, `target` stage'ini yig'ish uchun kerak bo'lgan wall time'ni (soniya) qaytaradi.

    - Stage: `{ name, seconds, needs }`. `needs` - shu stage'dan oldin tugashi kerak bo'lgan stage'lar (`FROM stage` yoki `COPY --from`).
    - Faqat `target` ga erishiladigan stage'lar bajariladi, qolganlari o'tkazib yuboriladi.
    - Mustaqil stage'lar parallel ishlaydi: stage'ning tugash vaqti = o'z `seconds` + `needs` dagilarning eng kech tugashi. Natija - `target` ning tugash vaqti.

    Starter hamma stage'ning vaqtini qo'shadi (eski ketma-ket builder). Testlar parallel stage'lar, ishlatilmaydigan stage, zanjir va romb ko'rinishidagi grafni tekshiradi.
  lang: ts
  starter: |
    type Stage = { name: string; seconds: number; needs: string[] };

    // target'ni yig'ish uchun wall time. Faqat target'ga erishiladigan stage'lar, mustaqillari parallel.
    function buildTime(stages: Stage[], target: string): number {
      // TODO: rekursiv ravishda tugash vaqtini hisoblang (memo bilan)
      return stages.reduce((sum, s) => sum + s.seconds, 0);
    }

    const stages: Stage[] = [
      { name: "deps", seconds: 6, needs: [] },
      { name: "assets", seconds: 4, needs: [] },
      { name: "lint", seconds: 100, needs: [] },
      { name: "final", seconds: 0, needs: ["deps", "assets"] },
    ];
    console.log("final:", buildTime(stages, "final"), "s, assets:", buildTime(stages, "assets"), "s");
  solution: |
    type Stage = { name: string; seconds: number; needs: string[] };

    // target'ni yig'ish uchun wall time. Faqat target'ga erishiladigan stage'lar, mustaqillari parallel.
    function buildTime(stages: Stage[], target: string): number {
      const byName = new Map(stages.map((s) => [s.name, s]));
      const memo = new Map<string, number>();
      const finish = (name: string): number => {
        const hit = memo.get(name);
        if (hit !== undefined) return hit;
        const s = byName.get(name);
        if (!s) throw new Error("noma'lum stage: " + name);
        const start = Math.max(0, ...s.needs.map(finish));
        const t = start + s.seconds;
        memo.set(name, t);
        return t;
      };
      return finish(target);
    }

    const stages: Stage[] = [
      { name: "deps", seconds: 6, needs: [] },
      { name: "assets", seconds: 4, needs: [] },
      { name: "lint", seconds: 100, needs: [] },
      { name: "final", seconds: 0, needs: ["deps", "assets"] },
    ];
    console.log("final:", buildTime(stages, "final"), "s, assets:", buildTime(stages, "assets"), "s");
  solutionNotes: |
    - Tugash vaqti rekursiv: `finish(stage) = seconds + max(finish(need))`. Bog'liqligi yo'q stage uchun max bo'sh to'plamda 0 hisoblanadi.
    - Target'dan orqaga yurish ishlatilmaydigan stage'larni o'z-o'zidan tashlab ketadi: `lint` hech qachon chaqirilmaydi. BuildKit ham shunday: graf target'dan hal qilinadi.
    - Memo shart: romb (ikki stage bir xil stage'ga bog'liq) holatida umumiy stage bir marta hisoblanadi, BuildKit ham uni bir marta bajaradi.
    - Wall time yig'indi emas, eng uzun zanjir. Shuning uchun uzun stage'ni bo'lish yoki bog'liqlikni uzish build'ni tezlatadi.
  checklist:
    - "Tugash vaqti = o'z vaqti + bog'liqliklarning eng kechi"
    - "Faqat target'dan erishiladigan stage'lar hisoblanadi"
    - "Mustaqil stage'lar qo'shilmaydi, maksimum olinadi"
    - "Umumiy stage (romb) memo bilan bir marta hisoblanadi"
---

## Muammo

Jamoa serverida `docker ps` birdan `Cannot connect to the Docker daemon at unix:///var/run/docker.sock` deb javob beradi. Shu bilan birga CI agentida konteynerlar ichidan `docker build` ishga tushirilmoqda va kimdir `/var/run/docker.sock` ni konteynerga mount qilishni taklif qildi. Boshqa safar `systemctl restart docker` dan keyin production'dagi hamma konteynerlar to'xtadi. Yana: CI'dagi build 40 soniya, lokal mashinada esa ikki baravar tez, chunki ikki stage parallel ishlaydi.

Bu holatlarning hammasi bitta savolga bog'liq: `docker run` va `docker build` buyrug'i yozilganda aslida qaysi jarayonlar ishlaydi va ular bir-biri bilan qanday gaplashadi. 7-darsda konteyner kernel nuqtai nazaridan ko'rindi (namespace, cgroup, root filesystem), 11-darsda containerd, runc va shim zanjiri umuman ko'rib chiqildi. Bu darsda shu zanjir Docker Engine ichida qanday yig'ilgani va BuildKit'ning o'rni ko'rsatiladi.

## Asosiy g'oya

### Mijoz va daemon

Docker mijoz-server arxitekturasi. `docker` buyrug'i (CLI) konteyner yaratmaydi: u foydalanuvchi buyrug'ini REST so'roviga aylantiradi va `dockerd` ga yuboradi. Odatiy transport unix socket `/var/run/docker.sock` (egasi root, guruhi `docker`), kerak bo'lsa TCP yoki SSH. Shu sababli `docker` guruhiga a'zolik amalda root huquqiga teng: socket orqali istalgan konteynerni (masalan hostning `/` ni mount qilgan) yaratish mumkin. Socketni konteynerga mount qilish ham shu xavfni beradi.

`dockerd` Docker ob'ektlarini boshqaradi: image, container, network, volume. U API'ni taqdim etadi, image'larni registry bilan almashadi (12-dars), tarmoq va volume'larni yaratadi (15 va 16-darslar), build so'rovlarini BuildKit'ga uzatadi. Konteyner jarayonlarini ishga tushirish va ularning hayotini ushlab turish esa containerd'ga topshirilgan.

### dockerd ostida: containerd, shim va runc

Zanjir shunday:

```mermaid
flowchart LR
    CLI["docker CLI"] -- "REST, unix socket" --> D["dockerd"]
    D -- "gRPC" --> C["containerd"]
    D -- "build so'rovi" --> B["BuildKit (dockerd ichida)"]
    C --> S["containerd-shim-runc-v2"]
    S --> R["runc"]
    R --> P["konteyner jarayoni (PID 1 konteynerda)"]
    S -. "ota jarayon" .-> P
```

- **containerd** image va snapshot'larni saqlaydi, konteynerni "task" sifatida boshqaradi. Docker'ning o'z containerd'i bor: bu muhitda dockerd uni `containerd --config /var/run/docker/containerd/containerd.toml` bilan o'z bolasi sifatida ishga tushirgan, socketi `/var/run/docker/containerd/containerd.sock`. Kubernetes (k3s) esa o'zining containerd'idan foydalanadi, ular bir mashinada bir-biriga aralashmaydi (alohida namespace: Docker uchun `moby`, Kubernetes uchun `k8s.io`).
- **containerd-shim-runc-v2** har konteyner uchun alohida jarayon: stdio va exit kodini ushlab turadi, runc chiqib ketgach konteyner jarayoniga ota bo'lib qoladi. Shim containerd'dan ajralgan (1-PID'ga qayta ota-ona qilingan), shu sababli containerd'ning o'zi qayta ishga tushsa ham konteyner yashaydi.
- **runc** OCI runtime: namespace'lar, cgroup'lar va root filesystem'ni yaratadi, `pivot_root` qiladi (Linux kursining 93-darsi) va konteyner jarayonini `exec` qiladi. Shundan keyin runc chiqib ketadi.

### Image store: containerd

Docker 29.0 dan boshlab toza o'rnatishlarda image'lar containerd image store'da saqlanadi (yangilangan o'rnatishlar eski `overlay2` graph driver'da qoladi). `docker info` da `Storage Driver: overlayfs` va `driver-type: io.containerd.snapshotter.v1` ko'rinadi: snapshotter overlayfs (10-dars), lekin uni containerd boshqaradi. Bu store multi-platform image'lar va attestation'lar (index, 12-dars) bilan ishlashga imkon beradi, lekin hujjatga ko'ra siqilgan va ochilgan layer'larni birga saqlagani uchun ko'proq disk oladi.

### BuildKit

`docker build` (aslida `docker buildx build`) ikki bosqichda ishlaydi. Dockerfile frontend orqali LLB (low-level build) grafiga aylanadi: bu content-addressable bog'liqlik grafi, har tugun (RUN, COPY) kirish digest'lari bilan aniqlanadi. Keyin BuildKit solver grafni bajaradi: mustaqil tugunlarni parallel, target'ga kerak bo'lmaganlarni umuman o'tkazib yuboradi, cache esa tugunning kirish checksum'lari bo'yicha qidiriladi (18 va 20-darslar). Docker Engine'da BuildKit dockerd ichiga qurilgan va default builder.

## Chuqurroq: aloqa kanallari va qayta ishga tushish

**API versiyasi.** Mijoz va daemon API versiyasini kelishadi (`docker version` ikkalasini ko'rsatadi; daemon eng kichik qo'llanadigan versiyani ham aytadi). Yangi CLI eski daemon bilan `DOCKER_API_VERSION` orqali ishlashi mumkin.

**Kontekstlar.** `docker context` CLI qaysi daemon'ga ulanishini belgilaydi (`unix:///var/run/docker.sock`, `ssh://host`). `DOCKER_HOST` ham shuni o'zgartiradi. Shu orqali lokal CLI bilan masofaviy dockerd'ni boshqarish mumkin.

**Daemon to'xtasa nima bo'ladi.** Docker hujjatiga ko'ra default'da daemon to'xtaganda ishlab turgan konteynerlar ham to'xtatiladi (`live-restore` yoqilmagan). `daemon.json` ga `"live-restore": true` yozilsa, konteynerlar daemon yo'q paytda ham ishlaydi va daemon qaytgach unga qayta ulanadi. Bu daemon'ni yangilash uchun foydali, lekin dockerd'ning o'zi bo'lmagani uchun shu vaqtda API ishlamaydi (log, exec, yangi konteyner yo'q). Shuning uchun production'da bir hostda ko'p konteyner ishlatadigan jamoa uchun muhim sozlama, lekin orkestrator (Kubernetes) bor bo'lsa, node'ni drain qilib yangilash ko'proq qo'llanadi.

**Build'ning ichki ketma-ketligi.** CLI context'ni (`.dockerignore` hisobga olingan) sessiya orqali BuildKit'ga uzatadi, solver LLB'ni bajaradi va natijani image store'ga yozadi. Shuning uchun `docker build` log'ida `[internal] load build context` va `exporting to image` bosqichlari bor. Hajmi katta context (node_modules) yuklanishi build'ni sekinlashtirishi mumkin (17-dars).

## Misol: real Docker 29 va BuildKit modeli

Avval real daemon. Versiyalar zanjirni ko'rsatadi: Engine 29.9.3, containerd v2.4.2, runc 1.5.3, `docker-init` (tini, 14-dars).

```bash
docker version --format 'client {{.Client.Version}} server {{.Server.Version}} api {{.Server.APIVersion}}'
docker info | grep -E "Storage Driver|driver-type|Cgroup Driver|Init Binary|Live Restore|Default Runtime"
```

```text
client 29.9.3 server 29.9.3 api 1.56
 Storage Driver: overlayfs
  driver-type: io.containerd.snapshotter.v1
 Cgroup Driver: cgroupfs
 Default Runtime: runc
 Init Binary: docker-init
 Live Restore Enabled: false
```

Endi CLI'siz API. Socketga to'g'ridan-to'g'ri `curl` bilan konteyner yaratamiz, ishga tushiramiz, tugashini kutamiz va log'ni o'qiymiz. `docker run` aynan shu to'rtta so'rovdan iborat (create, start, wait, logs):

```bash
S="curl -s --unix-socket /var/run/docker.sock"
$S -X POST -H 'Content-Type: application/json' -d '{"Image":"alpine:3.22","Cmd":["echo","salom"]}' "http://localhost/v1.56/containers/create?name=l13-api"
$S -o /dev/null -w "start %{http_code}\n" -X POST http://localhost/v1.56/containers/l13-api/start
$S -X POST http://localhost/v1.56/containers/l13-api/wait
$S "http://localhost/v1.56/containers/l13-api/logs?stdout=1" | strings
```

```text
{"Id":"24eb2a555fdc17e84b718c7fbc1f331c41eefa9d9aaa30e9b1eb6234695c11fc","Warnings":[]}
start 204
{"StatusCode":0}
salom
```

Image nomi `alpine:3.22` mirror orqali lokal image'ga mos kelgan holda yozilgan. Xuddi shu daemon `l13-sleeper` konteynerining jarayonlar zanjirini ko'rsatadi. Konteyner jarayonidan boshlab ota jarayonlarga yuramiz:

```bash
P=$(docker inspect -f '{{.State.Pid}}' l13-sleeper)
p=$P; while [ -n "$p" ] && [ "$p" != 1 ]; do echo "$p $(cat /proc/$p/comm)"; p=$(awk '/PPid/{print $2}' /proc/$p/status); done
cat /proc/$P/cgroup | head -2
```

```text
25153 sleep
25128 containerd-shim
9:name=systemd:/docker/98f620bf8b119917ec189979a70c536054bfb8c1f1aabae977a9c6d78b997355
8:pids:/docker/98f620bf8b119917ec189979a70c536054bfb8c1f1aabae977a9c6d78b997355
```

Zanjir: `sleep` (konteyner jarayoni) -> `containerd-shim` -> 1-PID. Dockerd va containerd bu daraxtda ota emas, shim ularga bog'liq emas. Cgroup yo'li `/docker/<konteyner id>` (bu muhitda cgroup v1 hybrid, Docker'ning cgroupfs driver'i). Jarayon o'z namespace'larida ishlaydi (`/proc/$P/ns/`), Linux kursining 92-darsida ko'rilganidek.

BuildKit parallel ishlashini real build bilan ko'ramiz. Dockerfile'da ikki mustaqil stage (`deps` 3 s, `assets` 2 s), ishlatilmaydigan `lint` stage (`sleep 30`) va ikkalasidan nusxa oladigan final stage bor:

```bash
docker build --no-cache --progress=plain -t l13-par . 2>&1 | grep -E "^#[0-9]+ (\[|DONE)|building with"
```

```text
#0 building with "default" instance using docker driver
#1 [internal] load build definition from Dockerfile
#1 DONE 0.0s
#2 [internal] load metadata for mirror.gcr.io/library/alpine:3.22
#2 DONE 0.0s
#3 [internal] load .dockerignore
#3 DONE 0.0s
#4 [assets 1/2] FROM mirror.gcr.io/library/alpine:3.22@sha256:49340b346798875b5592e5d420241f2f9cfba5f47e62ebb1446a1b34734e898f
#5 [deps 2/2] RUN sleep 3 && echo deps > /deps.txt
#6 [assets 2/2] RUN sleep 2 && echo assets > /assets.txt
#6 DONE 2.2s
#5 [deps 2/2] RUN sleep 3 && echo deps > /deps.txt
#5 DONE 3.3s
#7 [stage-3 2/3] COPY --from=deps /deps.txt /deps.txt
#7 DONE 0.0s
#8 [stage-3 3/3] COPY --from=assets /assets.txt /assets.txt
#8 DONE 0.0s
#9 DONE 0.1s
```

Build 3.6 soniyada tugadi (`time` bilan o'lchangan). Ketma-ket 5 soniyadan ko'p bo'lardi, `lint` stage'i log'da umuman yo'q: unga final image erishmaydi. `#5` va `#6` bir vaqtda boshlandi, `assets` oldin tugadi.

Endi shu mexanizm `ops.docker.build` modelida. Uchta mustaqil stage: `deps` 6 s, `assets` 4 s, `lint` 100 s (ishlatilmaydi). Model ham parallel va target'dan orqaga hal qiladi.

```ops run
const df = `FROM alpine:3.22 AS deps
RUN sleep 6
FROM alpine:3.22 AS assets
RUN sleep 4
FROM alpine:3.22 AS lint
RUN sleep 100
FROM alpine:3.22
COPY --from=deps /etc/os-release /deps
COPY --from=assets /etc/os-release /assets
`;
const r = ops.docker.build(df, {});
console.log("jami:", r.duration, "s | o'tkazilgan bosqich:", r.stages.filter((s) => !s.built).map((s) => s.name).join(", "));
r.timeline();
console.log("--target assets:", ops.docker.build(df, {}, { target: "assets" }).duration, "s");
console.log("ketma-ket (eski builder):", ops.docker.build("FROM alpine:3.22\nRUN sleep 6\nRUN sleep 4\n", {}).duration, "s");
```

```text
jami: 7.015 s | o'tkazilgan bosqich: lint
[deps 2/2] RUN sleep 6                 |    ################################### 6.15s
[assets 2/2] RUN sleep 4               |    ######################## 4.15s
[stage-3 2/3] COPY --from=deps /etc/os |                                        # 0.03s
[stage-3 3/3] COPY --from=assets /etc/ |                                        # 0.03s
--target assets: 4.955 s
ketma-ket (eski builder): 11.105 s
```

Jami 7 soniya atrofida: `deps` (6.15 s) va `assets` (4.15 s) bir vaqtda boshlanadi, ikkalasi tugagach final stage nusxa oladi. Yig'indi (10 s) emas, eng uzun zanjir hal qiladi. `--target assets` faqat shu stage va uning bog'liqliklarini bajaradi. Bir stage'da ketma-ket yozilgan ikki `RUN` esa 11 soniya oldi: parallelizm stage'lar orasida, bitta stage ichida emas. Model overhead (har RUN uchun 0.15 s) va real BuildKit farqi: real tarmoq va disk vaqti modelda yo'q.

Cache BuildKit grafining ikkinchi foydasi. Faqat `src` o'zgarganda `npm ci` qayta ishlamaydi:

```ops run
const df = `FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY src ./src
`;
const ctx = { "package.json": JSON.stringify({ name: "api", version: "1.0.0", dependencies: { fastify: "^5.0.0" } }), "package-lock.json": "{}", "src/server.js": "console.log(1)\n" };
const cache = ops.docker.cache();
const a = ops.docker.build(df, ctx, { cache });
const b = ops.docker.build(df, { ...ctx, "src/server.js": "console.log(2)\n" }, { cache });
for (const [n, r] of [["1-build", a], ["2-build", b]] as const) {
  console.log(n, "hit:", r.cacheHits, "miss:", r.cacheMisses, r.duration + "s");
}
for (const s of b.steps) console.log(s.cached ? "CACHED" : "RUN   ", s.instruction);
```

```text
1-build hit: 0 miss: 4 5.321s
2-build hit: 3 miss: 1 0.22s
CACHED WORKDIR /app
CACHED COPY package*.json ./
CACHED RUN npm ci --omit=dev
RUN    COPY src ./src
```

Birinchi build to'rt qadamni bajaradi, ikkinchisi faqat o'zgargan `COPY src` ni. Cache kaliti kirish checksum'lariga bog'liq, vaqtga emas (18-dars).

### Mashq: parallel build vaqti

Starter hamma stage'ni qo'shadi, ya'ni eski ketma-ket builder kabi ishlaydi.

```ops run
type Stage = { name: string; seconds: number; needs: string[] };

// target'ni yig'ish uchun wall time. Faqat target'ga erishiladigan stage'lar, mustaqillari parallel.
function buildTime(stages: Stage[], target: string): number {
  // TODO: rekursiv ravishda tugash vaqtini hisoblang (memo bilan)
  return stages.reduce((sum, s) => sum + s.seconds, 0);
}

const stages: Stage[] = [
  { name: "deps", seconds: 6, needs: [] },
  { name: "assets", seconds: 4, needs: [] },
  { name: "lint", seconds: 100, needs: [] },
  { name: "final", seconds: 0, needs: ["deps", "assets"] },
];
console.log("final:", buildTime(stages, "final"), "s, assets:", buildTime(stages, "assets"), "s");
```

```ops test
const S = (name: string, seconds: number, ...needs: string[]) => ({ name, seconds, needs });
const g1 = [S("deps", 6), S("assets", 4), S("lint", 100), S("final", 0, "deps", "assets")];
check("parallel stage'lar: max, yig'indi emas (6)", () => buildTime(g1, "final") === 6);
check("ishlatilmaydigan lint hisobga olinmaydi", () => buildTime(g1, "assets") === 4);
check("zanjir: 3+2+1 = 6", () => buildTime([S("a", 3), S("b", 2, "a"), S("c", 1, "b")], "c") === 6);
const diamond = [S("base", 2), S("left", 5, "base"), S("right", 1, "base"), S("top", 1, "left", "right")];
check("romb: 2+5+1 = 8, base bir marta", () => buildTime(diamond, "top") === 8);
check("final stage o'z vaqti qo'shiladi", () => buildTime([S("deps", 15), S("assets", 12), S("final", 3, "deps", "assets")], "final") === 18);
```

## Qachon qo'llamaslik kerak

- **docker.sock'ni konteynerga mount qilmang.** U konteynerga hostda root huquqini beradi. CI'da "konteyner ichida build" kerak bo'lsa, rootless BuildKit, kaniko-turdagi builder yoki alohida builder node ishlating. "Docker-in-Docker" (privileged) ham xavfsizlik trade-off'ini olib keladi.
- **TCP orqali daemon API'sini ochmang.** Autentifikatsiyasiz yoki TLS'siz `2375` port hostni to'liq egallash demak. SSH konteksti (`ssh://host`) xavfsizroq.
- **live-restore hamma narsani hal qilmaydi.** U faqat daemon yo'q paytda konteynerlarni tirik saqlaydi, daemon qaytgunicha API (log, exec, yangi konteyner) ishlamaydi. Rejali yangilash uchun node'ni trafikdan chiqarib qayta ishga tushirish aniqroq.
- **Parallelizm vaqt kafolati emas.** BuildKit graf bog'liqliklari bo'yicha parallel ishlaydi, lekin CPU yoki tarmoq cheklangan agentda bir vaqtda ishlaydigan stage'lar bir-biriga halaqit beradi. Wall time'ning ideal qiymati faqat resurs yetarli bo'lganda.
- **containerd image store disk'ni ko'proq oladi.** Hujjatga ko'ra siqilgan va ochilgan layer'lar ikkalasi ham saqlanadi. CI agentlarining diskini shunga qarab rejalang.

## Production'da

- `docker version` va `docker info`: API versiyasi, containerd va runc versiyasi, Storage Driver (overlay2 yoki containerd snapshotter), Cgroup Driver/Version, Live Restore.
- Jarayonlar daraxti: `ps -eo pid,ppid,comm --forest` da `dockerd`, `containerd`, har konteynerga bitta `containerd-shim`. Shim'lar soni ishlab turgan konteynerlar soniga teng, ortiqcha shim yetim konteynerdan darak beradi.
- `docker events` va `docker system events --since` lifecycle hodisalarini beradi (14-dars). `curl --unix-socket /var/run/docker.sock http://localhost/_ping` health-check sifatida: javob `OK`.
- dockerd'ning log'i: systemd'da `journalctl -u docker`. Konteyner "yo'qolgan" bo'lsa avval daemon'ning qayta ishga tushganini tekshiring.
- Build sekin bo'lsa `--progress=plain` bilan qaysi qadam vaqt olganini ko'ring va stage'lar orasida bog'liqlik keraksiz bog'lanmaganini tekshiring.

Tozalash (bu dars uchun): `docker rm -f l13-sleeper`, `docker rmi l13-par`.

## Xulosa

- `docker` CLI faqat REST API mijozi; hamma ish `dockerd` da. `docker.sock` ga kirish hostda root huquqiga teng.
- Zanjir: dockerd -> containerd -> containerd-shim-runc-v2 -> runc -> konteyner jarayoni. runc konteynerni yaratgach chiqib ketadi, shim esa ota jarayon, stdio va exit kodni ushlab turadi.
- Docker 29 da toza o'rnatishlarda image'lar containerd image store'da (snapshotter overlayfs); u multi-platform image va attestation'larni qo'llaydi, lekin disk ko'proq oladi.
- Default'da daemon to'xtasa konteynerlar ham to'xtaydi; `live-restore: true` buni o'zgartiradi.
- BuildKit Dockerfile'ni LLB grafiga aylantiradi: mustaqil stage'lar parallel, ishlatilmaydiganlari o'tkazib yuboriladi, cache kirish checksum'lari bo'yicha. Wall time eng uzun bog'liqlik zanjiriga teng.
