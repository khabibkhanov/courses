# Dars yozish qoidalari (DevOps kursi)

Bu fayl `/devops` kursidagi har bir darsni yozish uchun yagona standart. Format Clean Code, DSA, PostgreSQL, Networking va Linux kurslari bilan bir xil (`format: clean-code`): har dars bitta `.md` fayl, test va topshiriq frontmatter ichida. Tuzilma namunasi: `content/devops/lessons/001-devops-nima.md` (frontmatter, bo'limlar va laboratoriya bloklari uchun).

## Fayl

- Yo'l: `content/devops/lessons/NNN-slug.md` (NNN - uch xonali raqam, slug - `course.yaml`dagi bilan bir xil).
- Frontmatter sxemasi: `src/lib/content/loaders/clean-code.ts` (`n`, `slug`, `title`, `summary`, `duration`, `sources`, `quiz`, `task`). `title` `course.yaml`dagi bilan aynan bir xil. `sources` dagi id'lar `course.yaml`dagi shu dars uchun berilganlar (kerak bo'lsa `sources.yaml`dagi boshqa id ham qo'shish mumkin).
- Tekshiruv (repo ildizida, ikkalasi ham xatosiz o'tishi shart):
  - `npx tsx scripts/validate.ts devops N M` - struktura, so'z soni, taqiqlangan tirelar, quiz formati, lug'at.
  - `node scripts/ops-check.mjs content/devops/lessons/NNN-*.md` - har bir ` ```ops run ` blokni brauzerdagi bilan bir xil muhitda (TypeScript + `ops` kutubxonasi, 5 soniya chegarasi) ishga tushiradi va chiqishni keyingi ` ```text ` blok bilan solishtiradi; mashqda starter testdan yiqilishini va `task.solution` testlardan to'liq o'tishini tekshiradi. `--print` bilan har blok chiqishini ko'rsatadi: ` ```text ` blokni shu chiqishdan nusxalang, o'zingiz yozmang.
- Agent faqat o'z dars fayllarini va o'z lug'at faylini yozadi. `course.yaml`, `sources.yaml`, `src/lib/opslab/*`, `src/lib/labkit.ts`, skriptlar va boshqa darslarga tegmaydi. git, npm install va build ishga tushirmaydi. Yangi manba kerak bo'lsa, hisobotda so'raydi (id, sarlavha, muallif, yil, kind, tekshirilgan URL). Laboratoriyada kerakli imkoniyat yo'q yoki xato bo'lsa, uni aylanib o'tmang: hisobotda aniq yozing (nima kerak edi, qanday kod bilan qaytariladi).

## Til va uslub

- O'zbek tili, lotin yozuvi. Apostrof oddiy `'` (o', g', ma'no).
- Texnik terminlar inglizcha: container, image, layer, registry, build, cache, pipeline, job, runner, workflow, deploy, rollout, rollback, cluster, node, pod, Deployment, Service, Ingress, controller, scheduler, probe, request, limit, manifest, chart, state, plan, drift, metric, label, scrape, alert, trace, span, SLO, error budget, incident, on-call. Birinchi uchraganda qisqa o'zbekcha izoh berish mumkin. Buyruq, fayl yo'li, maydon, kalit, label va obyekt nomlari `inline code` ichida (`kubectl rollout undo`, `spec.template.metadata.labels`, `maxSurge`, `/metrics`, `restore-keys`).
- **Em-dash (—) va en-dash (–) taqiqlangan.** Faqat oddiy defis `-`. Oraliqlar ham defis bilan: "8-15 darslar". Validator tekshiradi.
- Emoji yo'q. Maqtov va bo'sh so'zlar yo'q. To'g'ridan-to'g'ri, aniq. "deylik", "taxminan", "xotiradan" so'zlari yo'q (taxminiy qiymat kerak bo'lsa "100 ms atrofida", "tartibi bo'yicha" deng).
- O'quvchi: Node.js backend dasturchi. Kod yozadi, `docker run` va `git push` qilgan, CI'da qizil build ko'rgan, `kubectl get pods` ishlatgan, lekin image qanday yig'ilishi, pipeline qanday ishlashi, Kubernetes pod'ni qanday joylashtirishi va production'ni qanday kuzatish kerakligini tizimli o'rganmagan. Linux kursini (namespace, cgroup, jarayon, signal, OOM) o'tgan deb hisoblang va kerak joyda unga havola bering ("Linux kursining 95-darsida"). Dasturlash asoslarini tushuntirmang. Mexanizmni esa to'liq tushuntiring: nima, nega shunday loyihalangan, qanday ko'rinadi (laboratoriyada va real asbob chiqishida), qachon muammo beradi, nimani o'lchash yoki sozlash mumkin.
- Har yangi mexanizm uchun tartib: (1) real muammo yoki savol (production'da nima ko'rinadi: deploy paytida 502 xatolar, `CrashLoopBackOff`, `OOMKilled`, `ImagePullBackOff`, `Pending` pod, CI 20 daqiqa ishlaydi, cache hech qachon tushmaydi, `terraform apply` bazani qayta yaratmoqchi, alert har kecha uyg'otadi lekin hech narsa buzilmagan), (2) mexanizmning o'zi va nega shunday, (3) laboratoriyada isbot (` ```ops run ` blok va natijasi), (4) chegara holatlar va narxi, (5) amaliy xulosa: nimani o'lchash, qaysi asbob bilan, nimani sozlash.
- Avvalgi darslarda o'rgatilmagan tushunchaga tayanmang; kerak bo'lsa "(54-darsda batafsil)" deb havola bering va bir gap bilan izoh qo'shing. Havola raqami va mavzusi `course.yaml`ga mos bo'lsin.
- Misollar domeni: bitta izchil loyiha bo'ylab. GPS trekerlardan telemetriya qabul qiluvchi tizim: `ingest-api` (Node.js, Fastify, HTTP qabul qiladi), `worker` (navbatdan o'qib PostgreSQL'ga yozadi), `dashboard` (Next.js), PostgreSQL, Redis, navbat. Shuningdek oddiy backend vaziyatlari (Node.js API, cron vazifalar, migratsiyalar, CI runner, log fayllar). Kompaniya nomi yo'q. foo/bar yo'q. "iQuariX" so'zi taqiqlangan. Ilova kodi kerak bo'lsa Node.js (` ```ts `), konfiguratsiya (` ```yaml `, ` ```dockerfile `, ` ```hcl `, ` ```ini `), shell (` ```bash `) oddiy blokda (ishga tushirilmaydi).

## Aniqlik va manbalar

- Birlamchi manbalar ustun: Kubernetes hujjatlari (kubernetes.io) va manba kodi, KEP'lar, OCI spetsifikatsiyalari, Docker/BuildKit hujjatlari, GitHub Actions hujjatlari, Terraform hujjatlari, Prometheus va OpenTelemetry hujjatlari, Google SRE kitoblari (sre.google, bepul onlayn). Kitoblar (Accelerate, DevOps Handbook) fon uchun.
- Manba kodi kerak bo'lsa `curl https://raw.githubusercontent.com/<org>/<repo>/<branch>/<yo'l>` ishlaydi (shell'da kubernetes.io, docs.docker.com va boshqa hujjat saytlari yopiq bo'lishi mumkin; ular uchun WebFetch, byudjet barcha agentlarga umumiy, tejang).
- Default qiymatlar (`maxSurge` 25%, `terminationGracePeriodSeconds` 30, probe `periodSeconds` 10, HPA tolerance 0.1, `group_wait` 30s, Terraform `-parallelism` 10, Actions cache hajm chegarasi) faqat hujjat yoki manba kodi bilan. Versiyaga bog'liq narsada versiyani ayting (Kubernetes 1.37, Docker 29, Helm 4, Terraform 1.17).
- Raqamlar (ms, MB, image hajmi, pipeline vaqti) faqat o'zingiz o'lchagan (laboratoriya yoki bu muhitdagi real asbob), hujjatda yozilgan, yoki aniq hisoblangan bo'lsa. Model natijasini real tizim natijasi sifatida taqdim etmang: "modelda" deb ayting va real tizim farqini matnda tushuntiring.
- Mualliflik huquqi: manbadan uzun iqtibos yo'q. Bitta manbadan ko'pi bilan bitta, 15 so'zdan qisqa iqtibos. Hujjat matnini ko'chirmang: o'z so'zingiz bilan tushuntiring.

### Real asboblar chiqishi

Bu muhit: Ubuntu 24.04, Linux 6.18 (Firecracker VM), x86-64, 4 CPU, 16 GB RAM, root. cgroup hybrid (v1 + v2 `/sys/fs/cgroup/unified`).

- Docker Engine 29 (BuildKit, buildx, compose v5): daemon ishlayapti (`docker info`). Docker Hub so'rovlari 429 qaytaradi: image'larni `mirror.gcr.io/library/<nom>:<tag>` dan oling (masalan `mirror.gcr.io/library/node:22-alpine`, `mirror.gcr.io/library/postgres:18-alpine`) va kerak bo'lsa `docker tag` bilan qisqa nomga o'zgartiring; `gcr.io/distroless/nodejs22-debian12` ham ishlaydi. Darsda Dockerfile'da odatiy nom (`node:22-alpine`) yozing; chiqishda mirror nomi ko'rinsa, uni o'zgartirmang yoki buyruqni shunday tuzingki nom ko'rinmasin.
- Kubernetes 1.37 (k3s `v1.37.3+k3s1`, bitta node `vm`): `export KUBECONFIG=/etc/rancher/k3s/k3s.yaml; kubectl ...`. CNI flannel, Service CIDR 10.43.0.0/16, pod CIDR 10.42.0.0/16, CoreDNS, metrics-server, local-path StorageClass, Traefik o'chirilgan. k3s'ning kubeadm klasteridan farqlarini (control plane bitta jarayonda, etcd o'rniga default'da SQLite/kine) matnda tushuntiring. Docker Hub image'lari bu klasterda mirror.gcr.io orqali avtomatik tortiladi (`nginx:alpine` yozish yetarli).
- `kubectl` 1.37.4, `helm` v4.3, `terraform` 1.17.3 (`export CHECKPOINT_DISABLE=1`; registry.terraform.io bu muhitda yopiq, provider yuklanmaydi: faqat o'rnatilgan `terraform_data` ishlaydi; haqiqiy bulut yo'q), `git`, `node` 22, `npm`, `python3`, `go`, `curl`, `jq`.
- Real asbob chiqishi darsda oddiy ` ```text ` blokda (oldidan ` ```bash ` blokda buyruq) beriladi va u **haqiqatan shu muhitda olingan** bo'lishi shart. O'zgaruvchan qiymatlarni (pod nomidagi hash, IP, AGE, digest) chiqishda qoldirish mumkin. Uzun chiqishni qisqartirsangiz `...` qatori bilan belgilang. Haqiqiy bulut (AWS, GCP), GitHub Actions runner, Argo CD kabi bu muhitda yo'q tizimlar uchun chiqish to'qimang: konfiguratsiyani ko'rsating, xatti-harakatini hujjat bo'yicha tushuntiring va laboratoriya modelida isbotlang.
- Nomlar to'qnashmasligi: siz yaratadigan Kubernetes namespace, Docker image/konteyner/network/volume, katalog va fayl nomlariga dars raqamini qo'shing (namespace `l53`, image `l17-api`, katalog `/tmp/l85`). Bir vaqtda boshqa agentlar ham shu mashinada va shu klasterda ishlaydi. Ishingiz tugagach o'zingiz yaratganlarni o'chiring (`kubectl delete namespace l53`, `docker rm -f`, `docker rmi`), boshqalarnikiga tegmang. Klaster va daemon'ni qayta ishga tushirmang, node'ni cordon/drain qilmang (drain darsida laboratoriya modelidan foydalaning), `docker system prune` kabi keng buyruqlar yo'q.

## Tuzilma (majburiy `##` bo'limlar, shu tartibda)

1. `## Muammo` - production'da ko'rinadigan aniq vaziyat yoki savol. Mexanizmni bilmasdan nega hal qilib bo'lmasligi.
2. `## Asosiy g'oya` - mexanizmning o'zi, nega shunday loyihalangan. Kerak bo'lsa `###` kichik bo'limlar.
3. `## Chuqurroq: ...` - ichki tafsilotlar (algoritm qadamlari, formulalar, holat o'tishlari, default qiymatlar), chegara holatlar, versiyalar orasidagi farqlar, parametrlar.
4. `## Misol: ...` - laboratoriya: ` ```ops run ` bloklar va ularning natijasi, har natija bo'yicha izoh; real asbob chiqishlari. Shu bo'lim ichida (yoki undan keyin `### Mashq: ...`) bitta mashq: ` ```ops run ` starter + ` ```ops test ` testlar.
5. `## Qachon qo'llamaslik kerak` - mexanizm yoki sozlama zarar qiladigan holatlar, noto'g'ri tasavvurlar, trade-off'lar, alternativalar.
6. `## Production'da` (tavsiya etiladi) - nimani o'lchash (qaysi buyruq, metrika, event yoki maydon), qaysi signal muammo belgisi, nimani sozlash, checklist.
7. `## Xulosa` - 4-6 ta qisqa band.

- Matn hajmi: kamida 1100 so'z (kod bloklarisiz), maqsad 1500-2200. Og'ir mavzularda (build cache, rolling update, probe'lar, graceful shutdown, resurslar, scheduler, Service, HPA, Terraform plan, PromQL, histogram, burn rate) ko'proq.
- Prose ichida uchta backtick yozmang, inline ham: validator kod bloklarini shu belgi bo'yicha ajratadi va bo'limlar yo'qolib qoladi. Blok turini aytish kerak bo'lsa `ops run` blok deb yozing.
- Mermaid diagramma (` ```mermaid `): arxitektura (control plane va node'lar, CI pipeline bosqichlari), `sequenceDiagram` (docker pull, kubectl apply dan pod ishga tushguncha, graceful shutdown, OIDC token almashinuvi), holat mashinasi (pod phase, alert holatlari), daraxt (route tree, Kustomize overlay). Tugun matnida qavs yoki maxsus belgi bo'lsa qo'shtirnoqqa oling: `A["kube-apiserver (REST)"]`.
- Jadval: parametrlar va default'lar, taqqoslashlar (alpine va distroless, Kustomize va Helm, push va pull GitOps).

## Laboratoriya (` ```ops run `)

` ```ops run ` - TypeScript kod; oldiga `ops` kutubxonasi qo'shiladi (`src/lib/opslab/lib.ts`, har funksiyada izoh bor - API bo'yicha shubha bo'lsa o'sha faylni o'qing). Brauzerda Web Worker'da ishlaydi, chegara 5 soniya, `import`/`require`, `fetch`, Node global'lari (`Buffer`, `process`) yo'q. Haqiqiy Docker, Kubernetes, GitHub yoki bulutga chiqish yo'q: hammasi deterministik **o'quv modellari**. Real tizim bilan farqni matnda aniq ayting.

Laboratoriya kutubxonasi `ops` global obyekt sifatida har ```ops run va ```ops test blokida tayyor turadi (import kerak emas). Hamma narsa deterministik: tasodif faqat `seed` orqali, vaqt modelning o'z soati (logik soniya). Har bo'limning to'liq ishlatilish namunalari agentlar uchun `.scratch/opslab/reports/*-test.ts` fayllarida (`yaml-test`, `semver-git-test`, `containers-test`, `ci-test`, `k8s-test`, `iac-test`, `prom-test`, `sre-test`). Dars yozishdan oldin tegishli test faylini o'qing va o'sha uslubda yozing. API'ni o'ylab topmang: bu yerda yoki test faylda yo'q funksiyani ishlatmang.

### Umumiy yordamchilar
- `ops.table(rows, columns?)` jadvalni **o'zi chop etadi** (ustunlar birinchi qatordan olinadi: qatorlar kalitlari turlicha bo'lsa `columns` bering; sonlar `String()` bilan chiqadi, `Infinity` ni `+Inf` qilib o'zingiz formatlang); `ops.plot({ nom: [[x, y], ...] }, { width, height, title })` ASCII grafik; `ops.prng(seed)`; `ops.hex`, `ops.hexdump`, `ops.Reader`, `ops.Writer`.
- `ops.sha256(str|bytes)` (hex), `ops.digest(x)` (`sha256:...`), `ops.canonical(obj)` (kanonik JSON), `ops.short(digest)`.
- `ops.cpuMilli("250m")`, `ops.memBytes("128Mi")`, `ops.bytesHuman(n)`, `ops.seconds("1h30m")`, `ops.dur(95)` (`"1m35s"`), `ops.columns(rows, header)` (kubectl uslubidagi ustunlar, matn qaytaradi).

### YAML, semver, git (1-modul)
- `ops.yaml.parse(text, { version: "1.2" | "1.1", merge })`, `parseAll`, `stringify(v, { indent, indentSeq })`, `lint(text)` (`[{ line, message }]`), `resolve(scalar, version)`. 1.1 rejimida `on`, `yes`, `y`, `no` boolean bo'ladi (Norway muammosi), 1.2 da satr. `<<` merge kalitlari ikkala rejimda yoqilgan. `?` murakkab kalitlar yo'q.
- `ops.semver`: `parse valid compare sort rsort gt lt eq`, `inc(v, "major"|"minor"|"patch"|"premajor"|"preminor"|"prepatch"|"prerelease", id?)`, `satisfies(v, range, { includePrerelease })`, `maxSatisfying`, `minSatisfying`, `explain(range)` (`^1.2.3` -> `>=1.2.3 <2.0.0-0`), `parseCommit(msg)`, `releaseType(commits)`, `nextVersion(cur, commits)`, `changelog(ver, commits, { date })`. 0.x da breaking change default bo'yicha major beradi (semantic-release va release-please default'i).
- `new ops.git.Repo({ branch, author, time })`: `commit(msg, files)`, `branch`, `checkout(ref, { create })`, `tag`, `merge(name, { ff, message, resolve })`, `squash`, `rebase`, `cherryPick`, `revert`, `mergeBase`, `ahead`, `diff`, `resolve("HEAD~2")`, `log({ graph, all, n })`, `branches()`. Konflikt butun fayl darajasida aniqlanadi va `{ type: "conflict", conflicts }` qaytadi.

### Konteynerlar (2-5-modullar)
- `ops.oci`: `layer(files)`, `untar(bytes)`, `image({ layers, config, architecture, os, history })`, `index(byPlatform)`, `selectPlatform(idx, platform)`, `inspect(img)`, `history(img)`.
- `new ops.Registry({ name, latencyMs, bandwidthMBps })`: `push`, `pull(ref, { have, platform })`, `resolve`, `tag`, `tags`, `catalog`, `delete`, `gc({ deleteUntagged })`, `stats`, `.log`.
- `ops.overlay.merge(lower[], upper?)`, `ops.overlay.container(layers)`: `read write append chmod remove diff upperSize ls commit` (copy-up va whiteout ko'rinadi).
- `ops.docker.build(dockerfile, ctxFiles, { cache, buildArgs, target, platform, secrets, progress, tag, noCache })` natijasi: `image layers steps logs size duration cacheHits cacheMisses stages fs pid1Shell`, `print()`, `history()`, `timeline()`. `ops.docker.cache()` build'lar orasida keshni saqlaydi; `ops.docker.cache({ key })` mashqda o'quvchining kesh kaliti funksiyasini ulaydi. `parseDockerfile`, `dockerignore`, `subst`, `images` (o'lchangan base image'lar).
- `new ops.docker.Engine()`: `run`, `stop`, `kill`, `start`, `rm`, `advance(sec)`, `ps`, `events`, `logs`, `inspect` (restart policy backoff; healthcheck bu modelda yo'q, u faqat `ops.compose` da).
- `ops.compose.load(text | [base, override], { name })` -> `up({ profiles, behavior })`, `advance`, `timeline`, `ps`, `resolve`, `state`, `order` (depends_on shartlari, healthcheck).
- Farqlar: qatlamlar siqilmagan tar (gzip hajmi x0.35 baholanadi); RUN kichik interpretator (`npm apk apt-get go adduser chown cp rm` va o'xshash), heredoc va ADD arxiv ochish yo'q; FROM digest'lari soxta; compose `!reset`/`!override` va restart policy'ni e'tiborsiz qoldiradi; `Engine` `memory`/`cpus` cheklovlarini qo'llamaydi (OOMKilled doim false); `oci.untar` opaque katalog uchun ota katalog yozuvlarini ham qaytaradi.

### CI/CD: GitHub Actions modeli (4-modul)
- `ops.ci.load(yamlText)` -> Workflow: `jobsGraph()`, `expandMatrix(jobId, ctx)`, `lint()`, `matches(event)`.
- `ops.ci.run(wf, opts)` -> `conclusion jobs duration billableMinutes cacheEvents artifacts`, `summary()`, `timeline()`, `log(jobName)`, `job(name)`. Qadam xulqi `{ matrix, runner, env, github, line }` funksiyasi bo'lishi mumkin; `cache: "npm"` kesh bilan bog'laydi (`cachedDuration`, `partialDuration`).
- `ops.ci.expr(e, ctx)`, `interpolate`, `cond`, `matches(on, event)` (`{ run, reason }`), `filterMatch(patterns, value)`, `hashFiles(files, ...patterns)`, `cron(expr).next(from, n)`, `simulate([{ at, event }], wf)` (concurrency), `cacheStore()`, `lint(wf)`, `deploySim({ strategy, ... })` (`printTimeline()`, downtime, rollback).
- Farqlar: kesh job boshida tiklanadi; reusable workflow ochilmaydi; 7 kunlik eviction yo'q (10 GB chegara bor); OS bo'yicha narx farqi yo'q; job darajasidagi `continue-on-error` modelda `needs` uchun muvaffaqiyat hisoblanadi (hujjat bilan tekshirilmagan, darsda bunga tayanmang); `summary()` dagi QUEUED faqat runner navbati, environment approval kutishi faqat `timeline()` da (`~`) ko'rinadi; event'ga mos kelmagan workflow 0 job bilan qaytadi; qadam xulqi kaliti satr bo'lsa qadam nomiga aynan mos keladi, qism moslik uchun `/regex/` yozing; `services:` simulyatsiya qilinmaydi; `run:` shell'i bajarilmaydi (`${GITHUB_SHA::7}` kabi shell kengaytmalari literal qoladi, `${{ github.sha }}` ishlating).

### Kubernetes klaster simulyatori (6-9-modullar)
- `const c = new ops.k8s.Cluster({ nodes: [{ name: "node-1", cpu: 4, memory: "8Gi", zone: "a", labels, taints }], version, seed, scheduler: { score, weights, strategy }, config })`. `nodes` - massiv (default bitta node).
- Ilova xulqi image nomiga bog'lanadi: `c.app("web:v1", { startup, ready, memory, cpuPerRps, cpuBase, latency (soniya), crashAfter, exitCode, runFor, livenessBreaksAfter, shutdown, ignoresSigterm, imageSize, errorRate })`, `c.missingImage(img)`.
- Obyektlar: `c.apply(yaml | obj)`, `create`, `delete(kind, name, { cascade, gracePeriodSeconds })`, `get(kind, name?, { selector })`, `patch`, `scale(kind, name, replicas)` (uchta argument), `label`, `taint`; rollout: `setImage(deploy, container, image)`, `rolloutUndo`, `rolloutRestart`, `rolloutPause`; tugunlar: `cordon`, `uncordon`, `drain(node, { timeout, ignoreDaemonSets })`, `evict`, `failNode`, `recoverNode`.
- `c.api`: `create update patch delete get list watch(kind, cb) evict requests` (`update` eskirgan `resourceVersion` bilan haqiqiy 409 Conflict xabarini beradi).
- Vaqt: `c.run(sec)`, `c.runUntil(pred)`, `c.at(t, fn)`, `c.now`. Chiqish: `c.kubectl("get pods -o wide")` (haqiqiy kubectl formatlari; chiqishni **o'zi chop etadi** va matnni ham qaytaradi, `console.log` ichiga olmang; faqat matn kerak bo'lsa `{ quiet: true }`), `c.traffic({ service, rps, duration })`, `c.trafficReport()`, `c.top()`, `c.events`, `c.timeline(selector, { every })`, `c.history`, `c.metrics`. Tekshiruv: `c.dns(name, { ndots })`, `c.schedulerExplain(pod)`, `c.pods()`, `c.readFile`, `c.env`.
- Formulalar real manbalardan: scheduler default plugin'lari, HPA `replica_calculator`, rolling update, CrashLoopBackOff (10 s dan 300 s gacha ikkilanadi), Job backoff.
- Farqlar: vaqt 1 soniyalik qadamlar; trafik navbat modeli va endpoint'larga teng bo'linadi; kube-proxy endpoint o'zgarishini 1 s kech ko'radi (shuning uchun preStop sleep'siz rolling update'da har o'chgan pod uchun 1 s chamasi xato bo'ladi, bu ataylab); image pull 14 MiB/s; `kubectl logs`, `-w`, `edit`, `get -L` va ControllerRevision yo'q; Service `sessionAffinity` ta'sir qilmaydi, EndpointSlice 100 tadan bo'linmaydi, `c.dns`/exec pod'ning `dnsConfig`/`dnsPolicy` sini hisobga olmaydi; HPA faqat Resource/ContainerResource metrikalari (External/Pods/Object yo'q, per-HPA `tolerance` yo'q, faqat `config.hpaTolerance`); probe'lar `initialDelaySeconds` dan boshlab sanaladi (kubelet esa `period` ga karrali tick'da); ReplicaSet pod'larni slow start'siz birdaniga yaratadi; NetworkPolicy obyekti qo'llanmaydi; `c.events` vaqti jadval namunalaridan oldin bo'lishi mumkin.

### IaC: Terraform, Kustomize, Helm (10-11-modullar)
- `const ws = ops.tf.workspace({ files: { "main.tf": "..." }, vars, cloud, backend, modules })`; `ws.plan({ refresh, target, replace, destroy })` -> `changes summary text`, `print()`, `json()`; `ws.apply(plan?, { parallelism })` -> `ok log errors timeline()`; `destroy stateList stateShow stateMv stateRm taint untaint forceUnlock graph edges output show stateJson write setVar`.
- `ops.tf.backend({ type, bucket, key, lockTable })` (lock, `advance(sec)`, `forceLock()`); `new ops.tf.Cloud({ seed, region })` (`modify` drift yaratish, `delete`, `failNext`, `list`, `log`); `ops.tf.parse`, `fmt`, `console`, `functions`, `cidrsubnet`, `cidrhost`.
- Provayderlar soxta AWS'ga o'xshash sxemalar, bulut xotirada. Plan matni Terraform 1.17.3 formatiga mos (`terraform_data` bilan solishtirilgan). Provisioner, `self`, workspace, masofaviy modul manbalari, `removed` bloki, `plan -refresh-only`, modulda `count`/`for_each` (aniq xato beradi), route table, NAT gateway va `aws_route` yo'q; mavjud obyekt ustiga qayta create (masalan `stateRm` dan keyin) "already exists" xatosini bermaydi, buni `cloud.failNext(type, msg, "create")` bilan ko'rsating; ikki workspace bir xil `Cloud` seed bilan bir xil id oladi, har biriga alohida `new ops.tf.Cloud({ seed })` bering. `aws_subnet` CIDR VPC ichida va boshqa subnet bilan kesishmasligi tekshiriladi (InvalidSubnet.Range / InvalidSubnet.Conflict). registry.terraform.io bu muhitda yopiq: real `terraform` bilan faqat `terraform_data` va `terraform_remote_state`.
- `ops.kustomize.build(files, dir)` (YAML qaytaradi), `buildObjects` (`{ resources, warnings }` qaytaradi, massiv emas), `smp`, `jsonPatch`, `hash` (configMapGenerator suffiksi); `ops.helm.template(chart, { values, set, releaseName, namespace })`, `render`, `tpl`, `lint`, `diff`, `release()` (`install upgrade rollback uninstall history manifest`; xatoda qaytish `rollbackOnFailure: true`, Helm 4 `--rollback-on-failure`), `lint(chart, { strict })`, `parseSet`, `installOrder`. Kustomize v5.8.1 va Helm v4.3 natijalari bilan solishtirilgan. Farqlar: subchart, `dependencies`, `condition` va `global` qo'llanmaydi; `values.schema.json` tekshirilmaydi; `release().manifest()` hook'larsiz (`helm get manifest` kabi), `template()` esa hook'larni ham chiqaradi.

### Observability: Prometheus, Alertmanager (13-modul)
- Instrumentatsiya: `new ops.prom.Counter|Gauge|Histogram|Summary({ name, help, labelNames, buckets, registers })`, `ops.prom.registry().metrics()`, `parseExposition`, `exposition`.
- `const db = new ops.prom.TSDB()`; `db.load("load 1m\n  http_requests_total{code=\"200\"} 0+10x30")` (promtool sintaksisi), `db.add`, `append`, `markStale`; generatorlar `ops.prom.gen.counter({ rate, start, end, step, resetAt, seed, jitter })`, `gen.gauge(fn, opts)`, `gen.histogram({ name, labels, buckets, rps, latency })`; `ops.prom.scrape({ targets, interval, start, end, up, db })`.
- So'rov: `ops.prom.query(db, expr, t)`, `queryRange(db, expr, { start, end, step })`, `print(res)`, `plot(res)`, `parse(expr)`. 692 ta so'rov real Prometheus 3.8.1 bilan qiymatma-qiymat mos.
- Qoidalar: `ops.prom.rules(yaml)`, `evaluateRules(db, rules, { start, end, step })` -> `timeline firingAt(t) toAlertmanager() printTimeline()`; `cardinality(db).print()`, `estimateSeries({ labels, buckets })`.
- `ops.alertmanager.load(yaml)`, `route(cfg, labels)`, `routesTree(cfg)` (`amtool config routes show` bilan bir xil), `simulate(cfg, alerts | ruleResult, { until, silences })` -> `notifications print()`.
- Farqlar: native histogram yo'q; klassik histogram `le` qiymati normallashtirilmaydi (Prometheus 3.x scrape'da `le="1"` ni `"1.0"` qiladi); rule evaluation jitter'siz; Alertmanager'da `resolve_timeout` va klaster yo'q. `toAlertmanager()` alert'ning `startsAt` ini firing boshlangan vaqt qilib yuboradi (Prometheus `rules/manager.go` SendAlerts: `StartsAt = FiredAt`), shuning uchun birinchi xabar `group_wait` dan keyin ketadi; `ops.alertmanager.simulate` YAML matnni ham qabul qiladi; `ops.slo.simulate` boshida tarix yo'q (uzun oynali alert uchun oldin normal tarix qo'shing); inhibition faqat manba alert birinchi yetib kelsa ishlaydi.

### SRE va xavfsizlik (12-14-modullar)
- `ops.slo`: `budget({ objective, window, requests })`, `table(objs, windows)`, `sli(good, total)`, `burnRate(errorRatio, objective)`, `timeToExhaustion(burn, window)`, `burnFor(frac, long, window)`, `multiwindow(window)` (SRE Workbook jadvali), `simulate({ objective, window, duration, step, errorRatio, rps, alerts })` (`print`, `plot`), `rules({ service, objective, sli, alerts })` (Prometheus qoidalari YAML), `fromBuckets`.
- `ops.trace`: `parseTraceparent`, `formatTraceparent`, `tracestate`, `samplers.always|never|ratio|parentBased`, `tracer({ service, seed, sampler })`, `simulateRequest(spec, opts)` (`print`, `printHops`, `criticalPath`, `toOTLP`), `tailSample`, `compareSampling`. `samplers.ratio(r, { precision })` OTel ProbabilitySampler (TraceIdRatioBased eskirgan); `th` spec algoritmi bilan, default precision 4 (0.1 -> `e666`, 0.01 -> `fd70a`).
- `ops.logs`: `json`, `parse`, `parseLogfmt`, `query(entries, logql, { time | start, end, step, limit })` (LogQL qismi), `generate`, `cost`. `| json` hamma maydonni label qiladi, metrik so'rovda `sum by (...)` ishlating.
- `ops.load`: `run(cfg)` (`summary()`, `plot(metric)`), `sweep(base, rpsList)`, `littles`, `mm1`, `mmc`, `capacity`, `k6Thresholds`. Diqqat: timeout + retry bor va `queueLimit` yo'q bo'lsa tizim yuklama kamaygandan keyin ham tiklanmaydi (retry storm, ataylab). Darsda buni ayting yoki `queueLimit` bering. Sweep uchun 60 s dan uzun ishga tushiring.
- `ops.chaos.experiment({ steadyState, inject, system, duration, window })`. Metrikalarda `errorRate` (har urinish) va `userErrorRate` (retry'dan keyin foydalanuvchi ko'rgan xato); `steadyState` ikkalasini ham qabul qiladi.
- `ops.rbac.authorize(subject, req, objects)`, `canI(subject, objects, { namespace })` (faqat `cluster-admin` tayyor rol); `ops.policy.podSecurity(podOrYaml, "baseline" | "restricted")` (xabarlar k8s manbasidan), `admission(objects, policies)` (`verifyImages` imzoni tekshirmaydi, faqat registry va digest).
- `ops.flags.evaluate(flag, ctx)`, `rolloutReport(flag, users)`, `bucket` (SHA-256 bilan); `ops.dora.metrics(deploys, { period })` (dora.dev nomlari: "Failed deployment recovery time", "Deployment rework rate").

### Qoidalar

- Har blok mustaqil: kerakli hamma narsani o'zi yaratadi.
- Determinizm: `Math.random()`, `Date.now()` ishlatmang (`ops.prng(seed)`, modellarning `seed` parametri).
- Hajm: blok 1-2 soniyadan tez ishlasin (brauzer chegarasi 5 s). Chiqishni 40 qatordan oshirmang (kerakli qismini tanlab chop eting).
- Har natijaga keyingi ` ```text ` blok qo'ying (ops-check `--print` dan nusxa). Qisqa chiqishni afzal ko'ring.
- Har darsda kamida ikkita ` ```ops run ` blok (bittasi mashq starteri bo'lishi mumkin). Modelga to'g'ridan-to'g'ri mos kelmaydigan darslarda (postmortem, on-call, platform engineering) laboratoriyani mavzuga yaqin hisoblashga qarating: SLO budjeti, incident timeline'dan MTTR, DORA metrikalari, eskalatsiya jadvali, xarajat hisobi.

### Mashq

- Har darsda bitta mashq (`## Misol` ichida yoki undan keyin `### Mashq: ...`):
  - ` ```ops run ` - starter: tayyor ma'lumot va o'quvchi to'ldiradigan funksiya(lar) (`function cacheKey(...) { // TODO }`). Starter xatosiz ishlashi, lekin kamida bitta testdan yiqilishi shart.
  - darhol keyin ` ```ops test ` - testlar: o'quvchi kodi bilan bir muhitda ishlaydi, `check(nom, () => boolean)`:

    ```ts
    check("maxSurge 25% va 4 replica uchun 1 qo'shimcha pod", () => surgePods(4, "25%") === 1);
    check("restore-keys prefiks bo'yicha eng yangisini oladi", () => pick(keys, ["npm-linux-"]) === "npm-linux-abc");
    ```

    4-6 ta test, o'zbekcha aniq nom bilan. Kamida bitta test starter'dagi misoldan boshqa kirish ma'lumoti bilan (yodlab qo'yilgan javob o'tmasin). Testlar `ops` kutubxonasidan etalon sifatida foydalanishi mumkin.
- `task` (frontmatter) - shu mashqning o'zi: `lang: ts` (ishga tushiriladigan til `ops`, lekin task kodi `ts` sifatida ko'rsatiladi), `starter` - body'dagi mashq starter'i bilan aynan bir xil, `solution` - to'liq to'g'ri yechim (ops-check uni testlar bilan tekshiradi), `solutionNotes` - markdown ro'yxat: g'oya, nega ishlaydi, nozik joylar. `checklist` - 3-6 ta band. `prompt` - masala sharti, nima yozish kerak, natija qanday tekshiriladi.

## Mashqlar (quiz)

- `quiz`: 5-7 savol. Yodlash emas, tushunish: "bu `kubectl get pods` chiqishida nima bo'lyapti", "nega bu cache hech qachon tushmaydi", "rollout paytida 502 qayerdan", "qaysi sozlamani o'zgartirish kerak", "bu `terraform plan` nima qiladi". Noto'g'ri variantlar ishonarli bo'lsin (keng tarqalgan noto'g'ri tasavvurlar). `answer` - 0 dan boshlanadigan indeks. **To'g'ri javob o'rnini aralashtiring** (0, 1, 2, 3 hammasi uchrasin, bitta darsda bir xil indeks ikki martadan ko'p takrorlanmasin). `explain` nega to'g'ri va nega boshqalari noto'g'ri ekanini aytadi.
## YAML ehtiyotkorligi

- `: ` yoki `#` bor, yoki `"`/`'`/`[`/`{`/`-`/`&`/`*`/`!`/`>`/`|`/`%`/`@`/`` ` `` bilan boshlanadigan qiymatlarni qo'shtirnoqqa oling. Kod va ko'p qatorli matn uchun `|` block scalar, bir xil chekinish bilan.
- Qo'shtirnoq ichida `"` bo'lsa `\"` qiling. Kod ichidagi template literal (`` ` ``) `|` block scalar ichida o'zgarishsiz qoladi.
- Frontmatter ichida tab yo'q (`/proc` chiqishlaridagi tab'larni bo'shliqqa almashtiring), 2 yoki 4 bo'shliq chekinish (izchil).

## Atamalar lug'ati

Dars yangi texnik atamani tushuntirsa, uni lug'at fayliga qo'shing (fayl nomi topshiriqda beriladi, masalan `content/glossary/devops-m07.yaml`):

```yaml
- term: OOMKilled
  aliases: [OOMKilled bo'ldi]
  uz: "Konteyner xotira limitidan oshganda kernel OOM killer uni o'ldirgani haqidagi holat sababi (reason). Exit kod 137 bo'ladi va kubelet restartPolicy bo'yicha qayta ishga tushiradi."
  course: devops
  lesson: 56
```

- `term` va `aliases` - darslar matnida (prose'da, frontmatter va kodda emas) aynan shu ko'rinishda uchraydigan shakllar, o'zbekcha qo'shimchalar bilan ham topiladi. Atama o'z darsida (`lesson`) matnda albatta uchrashi kerak (validator tekshiradi).
- `uz` - 1-2 gap, oddiy matn. `lesson` - atama batafsil tushuntirilgan dars.
- Juda keng so'zlarni (fayl, xotira, dastur) qo'shmang. Takror taqiqlangan: avval `grep -ri "term: <atama>" content/glossary/devops-*` bilan tekshiring (boshqa kurslarda shu atama bo'lsa ham, `devops` uchun alohida yozuv mumkin).

## Hisobot (agent oxirida, qisqa)

- Yozilgan fayllar va har birining so'z soni.
- Har dars uchun `validate.ts` va `ops-check.mjs` natijasi.
- Real asbob chiqishlari qaysi buyruq bilan olingani (qisqa).
- Ishonchsiz yoki tekshirib bo'lmagan faktlar.
- Laboratoriyadagi kamchilik yoki xato (bo'lsa).
- Qo'shilishi so'ralgan yangi manbalar (id, sarlavha, muallif, yil, kind, tekshirilgan URL).
