---
n: 12
slug: registry
title: "Registry: push va pull protokoli, tag, digest va multi-arch index"
summary: "Registry nima qiladi: content-addressable HTTP server. OCI Distribution API bo'yicha push (HEAD, POST, PUT blob, oxirida manifest) va pull (manifest, keyin faqat yo'q blob'lar), cross-repo mount, tag'ning o'zgaruvchanligi va digest'ning o'zgarmasligi, image reference'ni tahlil qilish qoidalari (docker.io default'lari), multi-arch index va attestation manifest'lari, manifest o'chirish va garbage collection. Real `registry:3` konteynerida va `ops.Registry` modelida isbotlanadi."
duration: 55
sources:
  - id: oci-distribution
    note: "Endpoint jadvali (end-1 ... end-13), blob yuklash usullari, mount, manifest yuklash, tags/list, referrers, DELETE, xato kodlari"
  - id: oci-index
    note: "Image index: platforms ro'yxati, platform tanlash"
  - id: docker-registry-api
    note: "Docker Registry HTTP API V2: Docker-Content-Digest sarlavhasi, Bearer token autentifikatsiyasi amaliyoti"
quiz:
  - q: "CI `ingest-api:v1.4` ni push qildi. Ertasi kuni kimdir shu tag'ga boshqa build'ni push qildi. Production'dagi Deployment `image: registry.example.com/ingest-api:v1.4` deb yozilgan, `imagePullPolicy: Always`. Yangi pod qaysi image'ni oladi?"
    options:
      - "Eski image'ni: tag birinchi push qilgan manifest digest'iga qotib qoladi"
      - "Yangi image'ni: tag o'zgaruvchan ko'rsatkich, push uni yangi digest'ga ko'chirgan"
      - "Hech birini: registry mavjud tag'ga ikkinchi push'ni xato bilan rad etgan bo'ladi"
      - "Node keshidagisini: `Always` rejimida ham bir xil tag registry'dan so'ralmaydi"
    answer: 1
    explain: "OCI spetsifikatsiyasida tag oddiy ko'rsatkich: PUT /manifests/v1.4 uni yangi digest'ga o'tkazadi (alohida sozlangan immutable-tag registry'lar bundan mustasno). Eski manifest digest bo'yicha hali olinadi. Aniq image kerak bo'lsa digest bilan pin qiling: ingest-api@sha256:..."
  - q: "Ikkinchi push'da `ingest-api:v2` ning faqat oxirgi layer'i o'zgargan. Registry log'ida nima ko'rinadi?"
    options:
      - "Har bir layer uchun POST + PUT: registry eski tag'dagi layer'larni yangi tag'ga bog'lamaydi"
      - "Manifest PUT qilinadi, layer'lar esa klient keshiga ishonib, umuman tekshirilmaydi"
      - "Har layer uchun HEAD, faqat yangi layer POST + PUT bilan yuklanadi, oxirida manifest PUT"
      - "Oxirgi layer'ning o'zgargan baytlari PATCH bilan yuboriladi, registry diff'ni qo'llaydi"
    answer: 2
    explain: "Blob'lar digest bo'yicha manzillanadi, shuning uchun HEAD /blobs/<digest> 200 qaytarsa yuklash kerak emas. Baytlar bo'yicha diff yo'q: layer butunligicha yuklanadi yoki umuman yuklanmaydi."
  - q: "Mac (arm64) da build qilingan image serverda (amd64) `exec format error` bilan yiqildi. Registry'da shu tag uchun nima bo'lgan?"
    options:
      - "Registry image'ni pull paytida amd64 ga o'girgan, lekin o'girish xato chiqqan"
      - "arm64 va amd64 layer'lari bir xil, xato esa serverdagi runc versiyasining eskirganidan"
      - "Index'da ikkala platforma bor, lekin `docker pull` ro'yxatdagi birinchisini olgan"
      - "Tag arm64 manifest'iga ko'rsatgan, amd64 varianti push qilinmagan"
    answer: 3
    explain: "Platformaga xos binar layer ichida. Tag bitta manifest'ga yoki index'ga ko'rsatadi; index bo'lsa pull platformaga mos manifest'ni tanlaydi (24-darsda buildx bilan yig'iladi). Index'siz push qilingan arm64 image amd64 serverda ishlamaydi."
  - q: "`docker pull node:22-alpine` va `docker pull team/worker` qaysi registry'ga murojaat qiladi?"
    options:
      - "Ikkalasi ham docker.io'ga: `library/node` va `team/worker`"
      - "Birinchisi docker.io'ga, ikkinchisi `team` nomli registry host'iga"
      - "Ikkalasi ham lokal image store'ga, registry `docker push`da ishlatiladi"
      - "Birinchisi docker.io'ga, ikkinchisi domen ko'rsatilmagani uchun xato"
    answer: 0
    explain: "Reference qoidasi: birinchi komponent domen deb olinishi uchun unda '.' yoki ':' bo'lishi, 'localhost' yoki bosh harf bo'lishi kerak. `team` bunday emas, shuning uchun docker.io/team/worker. Bitta komponentli nom library/ oladi."
  - q: "Jamoa registry'dagi eski tag'larni o'chirdi (`DELETE /manifests/<digest>`), lekin diskdagi joy bo'shamadi. Sabab nima?"
    options:
      - "DELETE manifest'ni olib tashlaydi, blob'lar esa garbage collection ishlaguncha diskda qoladi"
      - "Registry o'chirishni bajarmaydi: 202 javobi so'rov qabul qilinmay, bekor qilinganini bildiradi"
      - "Blob'lar o'chgan, lekin disk joyi registry jarayoni qayta ishga tushirilganda bo'shaydi"
      - "O'chirilgan manifest'lar blob'lar borligi uchun keyingi pull'da avtomatik qayta tiklanadi"
    answer: 0
    explain: "Manifest va blob alohida saqlanadi. Blob bir nechta image va repo orasida umumiy bo'lishi mumkin, shuning uchun uni mark-and-sweep GC o'chiradi: hech bir manifest ko'rsatmayotgan blob'lar ketadi. Joyni bo'shatish uchun GC yoki registry'ning retention siyosati kerak."
  - q: "`docker buildx imagetools inspect alpine:3.22` ro'yxatida 16 ta manifest bor, ulardan 8 tasi `unknown/unknown` platformada. Bu nima?"
    options:
      - "Yig'ish paytida buzilib qolgan noma'lum arxitektura image'lari"
      - "Eski Docker versiyalari platformani tanimasa oladigan fallback image'lar"
      - "Attestation (provenance, SBOM) manifest'lari, pull ularni tanlamaydi"
      - "Registry mirror tez-tez so'raladigan layer'lar uchun qo'shgan kesh yozuvlari"
    answer: 2
    explain: "BuildKit attestation'larni image index'ning alohida yozuvi sifatida saqlaydi (annotation: vnd.docker.reference.type=attestation-manifest). Platforma 'unknown/unknown' bo'lgani uchun pull ularni hech qachon runtime image sifatida tanlamaydi."
task:
  title: "Image reference'ni tahlil qilish"
  prompt: |
    `parseRef(ref)` funksiyasini yozing: image reference'ni `{ domain, repo, tag, digest }` ga ajratadi (qoidalar `distribution/reference` paketidan).

    - `@` dan keyingi qism - `digest`. Digest bor va tag aniq yozilmagan bo'lsa, `tag` bo'sh satr (`""`). Digest ham, tag ham yo'q bo'lsa `tag` - `"latest"`.
    - Tag - oxirgi `/` dan keyingi `:` dan keyin kelgan qism. Domendagi port (`localhost:5000`) tag emas.
    - Birinchi `/` gacha bo'lgan komponent domen hisoblanadi, agar u `localhost` bo'lsa yoki unda `.` yoki `:` bo'lsa yoki kichik harfga o'zgartirganda boshqacha bo'lsa (bosh harf bor). Aks holda domen `docker.io` va butun nom `repo` bo'ladi. `index.docker.io` ham `docker.io` ga aylanadi.
    - Domen `docker.io` bo'lib, repo'da `/` bo'lmasa, `library/` prefiksi qo'shiladi.

    Testlar `node:22-alpine`, `localhost:5000/app`, `team/worker`, digest'li va port + tag'li reference'larni tekshiradi.
  lang: ts
  starter: |
    type Ref = { domain: string; repo: string; tag: string; digest: string };

    // "node:22-alpine" -> docker.io/library/node:22-alpine; "localhost:5000/app" -> localhost:5000/app:latest
    function parseRef(ref: string): Ref {
      // TODO: digest (@), tag (:), domain qoidasi va docker.io default'larini qo'shing
      const parts = ref.split("/");
      return { domain: parts[0], repo: parts.slice(1).join("/"), tag: "latest", digest: "" };
    }

    const sample = ["node:22-alpine", "localhost:5000/app", "registry.example.com/team/ingest-api:v1.4", "team/worker"];
    for (const s of sample) {
      const r = parseRef(s);
      console.log(s.padEnd(44), "->", r.domain + "/" + r.repo + ":" + r.tag + (r.digest ? "@" + r.digest.slice(0, 15) : ""));
    }
  solution: |
    type Ref = { domain: string; repo: string; tag: string; digest: string };

    // "node:22-alpine" -> docker.io/library/node:22-alpine; "localhost:5000/app" -> localhost:5000/app:latest
    function parseRef(ref: string): Ref {
      let rest = ref;
      let digest = "";
      const at = rest.indexOf("@");
      if (at >= 0) {
        digest = rest.slice(at + 1);
        rest = rest.slice(0, at);
      }
      let tag = digest ? "" : "latest";
      const colon = rest.lastIndexOf(":");
      if (colon > rest.lastIndexOf("/")) {
        tag = rest.slice(colon + 1);
        rest = rest.slice(0, colon);
      }
      let domain = "docker.io";
      let repo = rest;
      const slash = rest.indexOf("/");
      if (slash >= 0) {
        const first = rest.slice(0, slash);
        if (first === "index.docker.io") {
          repo = rest.slice(slash + 1);
        } else if (first === "localhost" || /[.:]/.test(first) || first !== first.toLowerCase()) {
          domain = first;
          repo = rest.slice(slash + 1);
        }
      }
      if (domain === "docker.io" && !repo.includes("/")) repo = "library/" + repo;
      return { domain, repo, tag, digest };
    }

    const sample = ["node:22-alpine", "localhost:5000/app", "registry.example.com/team/ingest-api:v1.4", "team/worker"];
    for (const s of sample) {
      const r = parseRef(s);
      console.log(s.padEnd(44), "->", r.domain + "/" + r.repo + ":" + r.tag + (r.digest ? "@" + r.digest.slice(0, 15) : ""));
    }
  solutionNotes: |
    - Tag'ni topish uchun oxirgi `:` oxirgi `/` dan keyin turishi shart. Aks holda `localhost:5000/app` dagi port tag bo'lib ketadi.
    - Digest'ni birinchi ajratib oling: `sha256:...` ichida ham `:` bor, tartib teskari bo'lsa tag noto'g'ri topiladi.
    - Domen qoidasi: nuqta, port, `localhost` yoki bosh harf. `team/worker` da `team` bunday emas, shuning uchun u Docker Hub namespace'i. Qoida manbada shunday yozilgan, shuning uchun `Registry/app` ham domen bo'ladi.
    - `library/` prefiksi faqat docker.io da va repo'da `/` bo'lmaganda qo'shiladi.
    - Digest bor reference'da pull tag'ga qaramaydi: digest ustun. Shuning uchun `name@digest` da tag bo'sh.
  checklist:
    - "Digest `@` bo'yicha birinchi ajratiladi"
    - "Tag faqat oxirgi `/` dan keyingi `:` dan olinadi, portga tegmaydi"
    - "Domen: localhost, nuqta, port yoki bosh harf bo'lsa; aks holda docker.io"
    - "docker.io da bitta komponentli nom library/ oladi"
    - "Digest bor va tag yo'q bo'lsa tag bo'sh, ikkalasi ham yo'q bo'lsa latest"
---

## Muammo

`ingest-api` CI'da yig'ilib `registry.example.com/ingest-api:v1.4` ga push qilinadi. Uch hafta o'tib production'da nosozlik: pod `ImagePullBackOff` holatida va hodisalarda `manifest unknown` yozilgan. Boshqa safar teskari holat: hech narsa xato bermaydi, lekin staging va production "bir xil" `v1.4` tag'ini ishlatsa ham xatti-harakati har xil. Uchinchi holat: dasturchi Mac'da (arm64) image yig'ib push qildi, serverda (amd64) konteyner `exec format error` bilan yiqiladi. Yana: `worker` va `ingest-api` bir xil base layer'dan yig'ilgan, lekin har push CI'ni 400 MB trafik bilan to'ldiradi.

Bu to'rt muammo bitta savolga olib keladi: registry aslida nima saqlaydi va `docker push` bilan `docker pull` uning API'siga qanday so'rovlar yuboradi. Tag nimaga ko'rsatadi, digest nimani kafolatlaydi, "bir xil layer" registry'da qanday tanib olinadi. 8-9-darslarda image'ning o'zi (manifest, config, layer) o'rganildi. Bu darsda shu bo'laklar tarmoq orqali qanday ko'chadi.

## Asosiy g'oya

### Registry content-addressable HTTP server

Registry ikki xil narsa saqlaydi: **blob'lar** (layer arxivlari, image config'i) va **manifest'lar** (blob'larga digest orqali havola qiluvchi kichik JSON). Ular repository ichida `/v2/<name>/...` yo'llari bilan beriladi. Hammasi `sha256:...` digest bilan manzillanadi, ya'ni blob'ning "manzili" uning baytlarining hash'i. Shuning uchun registry bir xil blob'ni ikki marta saqlamaydi va mijoz blob'ni yuklab olgach hash'ini tekshirib, buzilmaganiga ishonch hosil qiladi.

OCI Distribution spetsifikatsiyasining asosiy endpoint'lari:

| Amal | So'rov | Muvaffaqiyat |
|---|---|---|
| API'ni tekshirish | `GET /v2/` | 200 (yoki 401, autentifikatsiya kerak) |
| Blob bormi | `HEAD /v2/<name>/blobs/<digest>` | 200 yoki 404 |
| Blob yuklashni boshlash | `POST /v2/<name>/blobs/uploads/` | 202 va `Location` |
| Blob'ni tugatish | `PUT <Location>?digest=<digest>` | 201 |
| Boshqa repo'dan mount | `POST .../uploads/?mount=<digest>&from=<repo>` | 201 |
| Manifest yuklash | `PUT /v2/<name>/manifests/<tag-or-digest>` | 201 |
| Manifest olish | `GET /v2/<name>/manifests/<tag-or-digest>` | 200 |
| Tag'lar ro'yxati | `GET /v2/<name>/tags/list` | 200 |
| O'chirish | `DELETE /v2/<name>/manifests/<digest>` | 202 |

Autentifikatsiya spetsifikatsiya doirasidan tashqarida: `/v2/` endpoint'i shunga ishlatilishi mumkin, lekin tafsilot belgilanmagan. Amalda Docker Hub, GHCR va mirror.gcr.io `401` va `WWW-Authenticate: Bearer realm="..."` sarlavhasi bilan javob beradi, mijoz token olib so'rovni takrorlaydi. `GET /v2/_catalog` (repo'lar ro'yxati) bu spetsifikatsiyada yo'q, lekin `registry` (distribution) uni qo'llaydi.

### Push va pull ketma-ketligi

Push'da tartib muhim: avval blob'lar, oxirida manifest. Manifest blob'larga havola qiladi, shuning uchun u yetib kelganda hammasi allaqachon turishi kerak (aks holda registry `MANIFEST_BLOB_UNKNOWN` qaytaradi).

```mermaid
sequenceDiagram
    participant C as docker push
    participant R as Registry
    C->>R: HEAD /v2/api/blobs/sha256:layer1
    R-->>C: 404 (yo'q)
    C->>R: POST /v2/api/blobs/uploads/
    R-->>C: 202 Location: /v2/api/blobs/uploads/uuid
    C->>R: PUT Location?digest=sha256:layer1 (baytlar)
    R-->>C: 201 Created
    C->>R: HEAD /v2/api/blobs/sha256:layer2
    R-->>C: 200 (bor, o'tkazib yuboriladi)
    C->>R: PUT /v2/api/manifests/v1.4
    R-->>C: 201 Created
```

Pull teskari tartibda ishlaydi: avval `GET /manifests/<tag>`, undan layer digest'lari ro'yxati olinadi, keyin faqat lokal store'da yo'q blob'lar `GET /blobs/<digest>` bilan olinadi. `Already exists` qatori ana shu tekshiruvning natijasi.

### Tag va digest

**Digest** manifest baytlarining hash'i. Manifest o'zgarsa digest o'zgaradi, shuning uchun `ingest-api@sha256:054b...` har doim aynan bir xil image'ga ko'rsatadi. **Tag** esa nom: `PUT /manifests/v1.4` shu nomni berilgan manifest digest'iga bog'laydi, va o'sha tag'ga ikkinchi marta PUT uni yangi digest'ga ko'chiradi. Eski manifest registry'da qoladi va digest bo'yicha olinadi, lekin tag unga endi ko'rsatmaydi. Registry'ning o'zi immutable tag'ni majburlashi mumkin (bu registry sozlamasi, protokol xususiyati emas), lekin bunga tayanish mumkin emas.

Shu sababli reproducible deploy uchun ikki yo'l bor: har build'ga noyob tag (commit SHA, 39-darsda) yoki manifest'ga digest bilan havola (`image: registry.example.com/ingest-api@sha256:...`). `latest` va `v1.4` kabi qayta ishlatiladigan tag'lar ikki muhitda ikki xil image berishi mumkin.

### Reference qanday o'qiladi

`docker pull node:22-alpine` da registry manzili yo'q. Mijoz reference'ni `distribution/reference` paketi qoidalari bilan tahlil qiladi. Birinchi `/` gacha qism domen hisoblanadi, agar u `localhost` bo'lsa, unda nuqta yoki port (`:`) bo'lsa yoki bosh harf bo'lsa. Aks holda domen `docker.io`, va `docker.io` da `/` siz nom `library/` prefiksini oladi. Shuning uchun `node` bu `docker.io/library/node:latest`, `team/worker` esa `docker.io/team/worker:latest`, `localhost:5000/app` esa lokal registry. Bu dars oxiridagi mashq aynan shu tahlil.

### Multi-arch index

Bitta tag bir nechta platforma uchun image bersa, tag manifest'ga emas **image index**ga (ba'zan "manifest list") ko'rsatadi. Index har platforma (`os`, `architecture`, `variant`) uchun alohida manifest digest'ini sanaydi. Pull avval index'ni oladi, mijozning platformasiga mos yozuvni tanlaydi va faqat o'sha manifest va uning layer'larini yuklaydi. Platformaga mos yozuv yo'q bo'lsa, `no matching manifest for linux/s390x` xatosi chiqadi. Index'siz push qilingan arm64 image amd64 serverda `exec format error` beradi: Docker uni baribir oladi, chunki tag bitta manifest'ga ko'rsatadi. Index'ni qanday yig'ish 24-darsda.

## Chuqurroq: yuklash usullari, GC va tekshiruvlar

Blob yuklashning bir necha usuli bor. **Monolitik**: `POST` (sessiya) va `PUT ?digest=` bilan butun blob bir so'rovda. **Chunked**: `PATCH` so'rovlari ketma-ket `Content-Range` bilan, oxirida `PUT`; chunk'lar tartib bilan kelishi shart, uzilgan yuklash `GET <Location>` bilan qayerda to'xtaganini aniqlaydi va davom ettiriladi. **Bitta POST**: `POST ?digest=` bilan hammasi bir so'rovda (registry ixtiyoriy qo'llaydi). `docker push` odatda birinchi usulni ishlatadi.

Registry kelgan baytlarning hash'ini o'zi hisoblaydi va `?digest=` bilan solishtiradi. Mos kelmasa `400 DIGEST_INVALID`. Shuning uchun registry'ga "buzuq" blob'ni yuklab bo'lmaydi, va mijoz pull'da hash'ni qayta tekshirgani uchun registry'dan buzuq blob kelsa ham yashirinmaydi. Boshqa xato kodlari: `BLOB_UNKNOWN`, `MANIFEST_UNKNOWN`, `NAME_UNKNOWN`, `UNAUTHORIZED`, `DENIED`, `TOOMANYREQUESTS` (429, `Retry-After` bilan).

**Cross-repo mount**: `ingest-api` va `worker` bir xil base layer'dan yig'ilgan. `worker` ni push qilganda mijoz layer'ni qayta yuklamaydi, `POST ...?mount=<digest>&from=ingest-api` yuboradi va registry blob'ni bir repo'dan ikkinchisiga baytlarni ko'chirmasdan ulaydi (201). Bu faqat bir registry ichida va mijoz `from` repo'ga o'qish huquqiga ega bo'lganda ishlaydi.

**Tag ro'yxati va referrers.** `tags/list` sahifalanadi: `?n=<son>&last=<oxirgi tag>`. Image'ga bog'langan artefaktlar (imzo, SBOM) manifest'dagi `subject` maydoni orqali `GET /v2/<name>/referrers/<digest>` da topiladi. Bu 25 va 38-darslarda kerak bo'ladi.

**O'chirish va GC.** `DELETE /manifests/<digest>` manifest va unga ko'rsatgan tag'larni olib tashlaydi (202). Blob'lar o'chmaydi: ular boshqa manifest'larga ham tegishli bo'lishi mumkin. Registry'ning garbage collection'i mark-and-sweep: hamma tirik manifest'lardan erishib bo'ladigan blob'larni belgilaydi, qolganlarini o'chiradi. Tag'siz qolgan manifest "tirik" hisoblanishi ham mumkin (digest bilan olinadi), shuning uchun untagged manifest'larni alohida tozalash kerak. Joyni bo'shatish uchun retention siyosati (masalan "oxirgi 20 ta tag") va GC birga ishlashi kerak.

**Index ichidagi attestation manifest'lar.** BuildKit provenance va SBOM'ni image bilan bir qatorda index'ning `unknown/unknown` platformali yozuvi sifatida saqlaydi. Pull ularni runtime image sifatida tanlamaydi, lekin ular `docker buildx imagetools inspect` ro'yxatida ko'rinadi.

## Misol: push, pull va tag laboratoriyada

Birinchi blok `ops.Registry` modelida ikki versiyani ketma-ket push qiladi. `ingest-api:v2` da faqat ilova layer'i o'zgargan. Natija: ikkinchi push 4 emas, 2 ta blob (yangi layer va yangi config) yuklaydi, 2 tasi `HEAD` bilan topilib o'tkazib yuboriladi.

```ops run
const base = ops.oci.layer({ "/bin/node": { content: "node", size: 40_000_000 }, "/etc/os-release": "alpine" });
const deps = ops.oci.layer({ "/app/node_modules/fastify/index.js": { content: "f", size: 8_000_000 } });
const app1 = ops.oci.layer({ "/app/server.js": "console.log(1)" });
const app2 = ops.oci.layer({ "/app/server.js": "console.log(2)" });
const v1 = ops.oci.image({ layers: [base, deps, app1], config: { Cmd: ["node", "/app/server.js"] } });
const v2 = ops.oci.image({ layers: [base, deps, app2], config: { Cmd: ["node", "/app/server.js"] } });
const reg = new ops.Registry({ name: "registry.example.com", latencyMs: 20, bandwidthMBps: 50 });
const s1 = reg.push("ingest-api", "v1", v1);
console.log("v1:", s1.uploaded, "yuklandi,", s1.skipped, "o'tkazildi,", ops.bytesHuman(s1.bytes), s1.seconds + "s");
const s2 = reg.push("ingest-api", "v2", v2);
console.log("v2:", s2.uploaded, "yuklandi,", s2.skipped, "o'tkazildi,", ops.bytesHuman(s2.bytes), s2.seconds + "s");
const w = reg.push("worker", "v1", v2);
console.log("worker:", w.mounted, "blob mount qilindi, yuklandi:", w.uploaded);
console.log(reg.log.filter((l) => l.includes("mount=")).slice(0, 2).join("\n"));
const p = reg.pull("ingest-api:v2", { have: new Set([base.digest, deps.digest]) });
console.log(p.lines.join("\n"));
```

```text
v1: 4 yuklandi, 0 o'tkazildi, 16Mi 0.596s
v2: 2 yuklandi, 2 o'tkazildi, 694 0.18s
worker: 4 blob mount qilindi, yuklandi: 0
POST /v2/worker/blobs/uploads/?mount=sha256:3ffed0f9dc0f...&from=ingest-api -> 201 Created
POST /v2/worker/blobs/uploads/?mount=sha256:27e2f201bbe4...&from=ingest-api -> 201 Created
v2: Pulling from ingest-api
3ffed0f9dc0f: Already exists
27e2f201bbe4: Already exists
99e360d55ae5: Pull complete
Digest: sha256:79a7bbc6a9935cadc164a28cc46c6e896e87ddb8c1fb96f2e888bd5507de0b35
Status: Downloaded newer image for registry.example.com/ingest-api:v2
```

Model sonlari: `bytes` siqilgan layer hajmi (gzip x0.35 baholanadi), `seconds` esa latency va o'tkazish tezligidan hisoblangan. Real tarmoqda bu sonlar boshqacha bo'ladi, lekin HEAD, POST, PUT, mount ketma-ketligi aynan shu. Pull oxirida ikki layer `Already exists` (lokal `have` to'plamida bor edi), faqat ilova layer'i `Pull complete`.

Endi tag, digest, index va GC. Index ikki platformani bitta tag ostida beradi; tag'ga ikkinchi push uni yangi digest'ga ko'chiradi, lekin eski digest bo'yicha pull hali ishlaydi. GC dan keyin esa u ham yo'qoladi.

```ops run
const { oci } = ops;
const mk = (arch: string, tag: string) => oci.image({ layers: [oci.layer({ "/app/server.js": "v" + tag })], architecture: arch, config: { Cmd: ["node", "/app/server.js"] } });
const amd = mk("amd64", "1"), arm = mk("arm64", "1");
const idx = oci.index({ "linux/amd64": amd, "linux/arm64": arm });
const reg = new ops.Registry({ name: "registry.example.com" });
const pushed = reg.push("ingest-api", "v1", idx);
console.log("index digest:", ops.short(pushed.digest), "mediaType:", idx.index.mediaType);
const a = reg.pull("ingest-api:v1", { platform: "linux/arm64" });
console.log("arm64 pull ->", ops.short(a.image!.manifestDigest), a.image!.platform.architecture);
try { reg.pull("ingest-api:v1", { platform: "linux/s390x" }); } catch (e: any) { console.log(e.message); }
const before = reg.resolve("ingest-api:v1").digest;
reg.push("ingest-api", "v1", mk("amd64", "2"));
console.log("tag ko'chdi:", ops.short(before), "->", ops.short(reg.resolve("ingest-api:v1").digest));
console.log("eski digest hali pull qilinadi:", reg.pull("ingest-api@" + before).digest === before);
const g0 = reg.gc();
const g1 = reg.gc({ deleteUntagged: true });
console.log("gc oddiy:", g0.deleted.length, " deleteUntagged:", g1.deleted.length);
try { reg.pull("ingest-api@" + before); } catch (e: any) { console.log(e.message); }
```

```text
index digest: 66d9221167b5 mediaType: application/vnd.oci.image.index.v1+json
arm64 pull -> 29dec3d7026d arm64
ops.oci.selectPlatform: no matching manifest for linux/s390x in the manifest list entries
tag ko'chdi: 66d9221167b5 -> 72ded7cc6c9e
eski digest hali pull qilinadi: true
gc oddiy: 0  deleteUntagged: 3
ops.Registry.pull: registry.example.com/ingest-api:sha256:66d9221167b5: not found (MANIFEST_UNKNOWN: manifest unknown)
```

Oddiy `gc()` hech narsa o'chirmadi: eski index digest bo'yicha hali "tirik" hisoblanadi. Faqat tag'siz manifest'larni ham tozalaydigan rejimda (`deleteUntagged`) uning uchta blob'i ketdi va eski digest bo'yicha pull `MANIFEST_UNKNOWN` ga o'tdi. Real registry'da bu holat deploy'ni sindirishi mumkin: eski digest'ga pin qilingan manifest GC'dan keyin yo'q bo'lsa, rollback ishlamaydi.

### Real registry: `registry:3`

Endi o'sha protokol haqiqiy registry'da. `registry:3` (distribution) konteynerini `127.0.0.1:5012` da ishga tushiramiz va Docker bilan image push qilamiz. Registry log'i har so'rovni ko'rsatadi.

```bash
docker run -d --name l12-registry -p 127.0.0.1:5012:5000 mirror.gcr.io/library/registry:3
curl -si http://127.0.0.1:5012/v2/ | head -3
docker tag mirror.gcr.io/library/alpine:3.22 127.0.0.1:5012/l12/alpine:v1
docker push 127.0.0.1:5012/l12/alpine:v1
```

```text
HTTP/1.1 200 OK
Content-Length: 2
Content-Type: application/json

The push refers to repository [127.0.0.1:5012/l12/alpine]
710f3da1112f: Pushed
v1: digest: sha256:9db2934886712d877c932e07249c75a59e6ca27adfbccc05261987a17bef2d63 size: 1022
```

Registry log'ining so'rovlari (sarlavhalar va hash'lar qisqartirilgan):

```text
"HEAD /v2/l12/alpine/blobs/sha256:812e99317af7..." 404
"HEAD /v2/l12/alpine/blobs/sha256:710f3da1112f..." 404
"POST /v2/l12/alpine/blobs/uploads/" 202
"POST /v2/l12/alpine/blobs/uploads/" 202
"PUT /v2/l12/alpine/blobs/uploads/<uuid>?digest=sha256:812e99317af7..." 201
"PUT /v2/l12/alpine/blobs/uploads/<uuid>?digest=sha256:710f3da1112f..." 201
"HEAD /v2/l12/alpine/manifests/v1" 404
"PUT /v2/l12/alpine/manifests/v1" 201
```

Model bilan bir xil ketma-ketlik: ikki blob (config va layer) uchun HEAD 404, sessiya ochish (POST 202), PUT ?digest= (201), manifest uchun HEAD va PUT. Endi xuddi shu image'ni `l12/tools` repo'siga push qilamiz:

```text
"HEAD /v2/l12/tools/blobs/sha256:812e99317af7..." 404
"HEAD /v2/l12/tools/blobs/sha256:710f3da1112f..." 404
"POST /v2/l12/tools/blobs/uploads/?mount=sha256:710f3da1112f...&from=l12/alpine" 201
"POST /v2/l12/tools/blobs/uploads/?mount=sha256:812e99317af7...&from=l12/alpine" 201
"HEAD /v2/l12/tools/manifests/v1" 404
"PUT /v2/l12/tools/manifests/v1" 201
```

Baytlar yuborilmadi: ikkala blob `mount` bilan ulandi. Docker mijozi uchun HEAD 404 kutilgan javob (bu repo'da hali yo'q), mount esa registry'ning boshqa repo'dagi nusxasini topishiga tayanadi.

Tag'ning o'zgaruvchanligini ham real registry ko'rsatadi. `curl -I` bilan `Docker-Content-Digest` sarlavhasi tag nimaga ko'rsatayotganini beradi:

```bash
curl -sI -H 'Accept: application/vnd.oci.image.manifest.v1+json' http://127.0.0.1:5012/v2/l12/alpine/manifests/v1 | grep -i docker-content-digest
# boshqa image'ni xuddi shu tag'ga push qilamiz
docker push 127.0.0.1:5012/l12/alpine:v1
curl -sI -H 'Accept: application/vnd.oci.image.manifest.v1+json' http://127.0.0.1:5012/v2/l12/alpine/manifests/v1 | grep -i docker-content-digest
```

```text
Docker-Content-Digest: sha256:9db2934886712d877c932e07249c75a59e6ca27adfbccc05261987a17bef2d63
v1: digest: sha256:054b20a82300a36310d0c47205779a3f8b66ead22623500530ebe53d74b20487 size: 855
Docker-Content-Digest: sha256:054b20a82300a36310d0c47205779a3f8b66ead22623500530ebe53d74b20487
```

Bitta `v1` tag'i ikki xil digest'ga ko'rsatdi. Eski digest'ni `DELETE` qilish ham mumkin: bu registry sozlamasida o'chirish yoqilgan ekan, `202` qaytdi, ikkinchi `DELETE` esa `MANIFEST_UNKNOWN` berdi.

Digest tekshiruvi ham real: noto'g'ri `?digest=` bilan yuklashga urinish `400` qaytaradi, to'g'ri hash bilan esa `201`.

```bash
L=$(curl -si -X POST http://127.0.0.1:5012/v2/l12/test/blobs/uploads/ | grep -i '^location' | tr -d '\r' | awk '{print $2}')
curl -s -X PUT -H 'Content-Type: application/octet-stream' --data-binary @blob.bin \
  "$L&digest=sha256:0000000000000000000000000000000000000000000000000000000000000000"
```

```text
{"errors":[{"code":"DIGEST_INVALID","message":"provided digest did not match uploaded content","detail":"invalid digest for referenced layer: sha256:0000000000000000000000000000000000000000000000000000000000000000, content does not match digest"}]}
```

Nihoyat, haqiqiy multi-arch index. `mirror.gcr.io` `401` va `Bearer realm` bilan javob beradi, anonim token olib `alpine:3.22` index'ini o'qiymiz va platformalarni sanaymiz:

```bash
T=$(curl -s "https://mirror.gcr.io/v2/token?scope=repository:library/alpine:pull" | jq -r .token)
curl -s -H "Authorization: Bearer $T" -H 'Accept: application/vnd.oci.image.index.v1+json' \
  https://mirror.gcr.io/v2/library/alpine/manifests/3.22 \
  | jq -r '.manifests[] | .platform.os + "/" + .platform.architecture + (if .platform.variant then "/" + .platform.variant else "" end)' | sort | uniq -c
```

```text
      1 linux/386
      1 linux/amd64
      1 linux/arm/v6
      1 linux/arm/v7
      1 linux/arm64/v8
      1 linux/ppc64le
      1 linux/riscv64
      1 linux/s390x
      8 unknown/unknown
```

Sakkizta haqiqiy platforma va sakkizta `unknown/unknown` attestation yozuvi: har platforma uchun bittadan.

### Mashq: image reference'ni tahlil qilish

Starter reference'ni oddiy `/` bo'yicha bo'ladi va docker.io default'larini, tag va digest'ni bilmaydi.

```ops run
type Ref = { domain: string; repo: string; tag: string; digest: string };

// "node:22-alpine" -> docker.io/library/node:22-alpine; "localhost:5000/app" -> localhost:5000/app:latest
function parseRef(ref: string): Ref {
  // TODO: digest (@), tag (:), domain qoidasi va docker.io default'larini qo'shing
  const parts = ref.split("/");
  return { domain: parts[0], repo: parts.slice(1).join("/"), tag: "latest", digest: "" };
}

const sample = ["node:22-alpine", "localhost:5000/app", "registry.example.com/team/ingest-api:v1.4", "team/worker"];
for (const s of sample) {
  const r = parseRef(s);
  console.log(s.padEnd(44), "->", r.domain + "/" + r.repo + ":" + r.tag + (r.digest ? "@" + r.digest.slice(0, 15) : ""));
}
```

```ops test
const d = "sha256:" + "ab12".repeat(16);
const eq = (ref: string, domain: string, repo: string, tag: string, digest = "") => {
  const r = parseRef(ref);
  return r.domain === domain && r.repo === repo && r.tag === tag && r.digest === digest;
};
check("node:22-alpine docker.io/library/node ga aylanadi", () => eq("node:22-alpine", "docker.io", "library/node", "22-alpine"));
check("tag yo'q bo'lsa latest", () => eq("node", "docker.io", "library/node", "latest"));
check("localhost:5000 dagi port tag emas", () => eq("localhost:5000/app", "localhost:5000", "app", "latest"));
check("domenli ko'p qismli repo va tag", () => eq("registry.example.com/team/ingest-api:v1.4", "registry.example.com", "team/ingest-api", "v1.4"));
check("team/worker domen emas, docker.io namespace'i", () => eq("team/worker", "docker.io", "team/worker", "latest"));
check("digest bor, tag yo'q: tag bo'sh", () => eq("ingest-api@" + d, "docker.io", "library/ingest-api", "", d));
check("IP:port domen, tag va digest birga", () => eq("10.0.0.5:5000/a/b:v2@" + d, "10.0.0.5:5000", "a/b", "v2", d));
```

## Qachon qo'llamaslik kerak

- **Qayta ishlatiladigan tag'ga tayanmang.** `latest` yoki `v1` tag'iga deploy qilgan jamoa ikki pod'da turli image olishi mumkin (biri eski pull'dan, ikkinchisi yangisidan). Production manifest'ida o'zgarmas tag (commit SHA) yoki digest ishlating.
- **Digest bilan pin qilish ham bepul emas.** Digest'ni odam o'qimaydi, rollback uchun avvalgi digest'ni qayerdadir saqlash kerak va GC o'sha manifest'ni o'chirib yubormasligi lozim. Odatiy yechim: tag (o'qish uchun) va digest (haqiqat manbai) birga, masalan pipeline digest'ni deploy manifest'iga yozadi (promotion, 39-dars).
- **Registry bo'sh joyni o'zi tozalamaydi.** Har CI push yangi tag beradi va bir necha oyda terabaytlar yig'iladi. Retention siyosati va GC rejalashtirilmasa, disk to'ladi. Managed registry'larda retention qoidalari sozlanadi (masalan ECR lifecycle policy, Artifact Registry cleanup policy).
- **Hammasini o'zingiz hostlamang.** `registry:3` o'rganish va CI keshi uchun yaxshi, lekin production uchun autentifikatsiya, TLS, zaxira nusxa va GC kerak. Boshqariladigan registry odatda arzonroq.
- **Pull-through cache va rate limit.** Docker Hub anonim so'rovlarni cheklaydi (bu muhitda ham `429` oldik, shuning uchun image'lar `mirror.gcr.io` orqali olindi). CI uchun mirror yoki o'z registry'ingizga ko'chirilgan base image'lar `TOOMANYREQUESTS` xatolarining oldini oladi.

## Production'da

- Tag nimaga ko'rsatayotganini bilish: `curl -sI -H 'Accept: application/vnd.oci.image.manifest.v1+json' <registry>/v2/<repo>/manifests/<tag>` va `Docker-Content-Digest`, yoki `docker buildx imagetools inspect <ref>` (index va platformalar bilan).
- Deploy qilingan image'ning digest'ini yozib qo'ying: Kubernetes'da `kubectl get pod -o jsonpath='{.status.containerStatuses[*].imageID}'` real digest'ni beradi. Incident paytida "qaysi image ishlayapti" savoliga javob shu.
- `manifest unknown` (404 MANIFEST_UNKNOWN) tag yoki digest registry'da yo'qligini bildiradi: tag'ni noto'g'ri yozish, GC yoki retention o'chirgan bo'lishi mumkin. `unauthorized` esa token yoki imagePullSecret muammosi. `429` rate limit.
- Multi-arch kerak bo'lsa index borligini tekshiring: `imagetools inspect` da barcha kerakli platformalar ko'rinishi shart (`unknown/unknown` attestation'lar bundan mustasno).
- Registry hajmini kuzating: repo bo'yicha tag soni va umumiy disk. GC'ni qo'lda ishga tushirishdan oldin qaysi manifest'lar tag'siz ekanini bilib oling.

Tozalash (bu dars uchun): `docker rm -f l12-registry` va `docker rmi` bilan `127.0.0.1:5012/l12/...` tag'lari.

## Xulosa

- Registry blob'lar va manifest'larni digest bilan manzillaydigan HTTP server: push avval blob'lar (`HEAD`, `POST`, `PUT ?digest=`), keyin manifest; pull manifest'dan boshlanadi va faqat yo'q layer'larni oladi.
- Layer'lar digest bo'yicha dedublikatsiya qilinadi: bir xil layer qayta yuklanmaydi (HEAD 200) va repo'lar orasida `mount` bilan ulanadi.
- Tag o'zgaruvchan ko'rsatkich, digest o'zgarmas identifikator. Reproducible deploy uchun commit SHA tag'i yoki `name@sha256:...`.
- Reference'da domen yo'q bo'lsa `docker.io`, bitta komponentli nom `library/` oladi; domen qoidasi: `localhost`, nuqta, port yoki bosh harf.
- Multi-arch image'da tag index'ga ko'rsatadi va pull platformaga mos manifest'ni tanlaydi; index bo'lmasa platforma mos kelmaydi (`exec format error`). `unknown/unknown` yozuvlar attestation'lar.
- Manifest'ni o'chirish disk bo'shatmaydi: blob'lar GC va retention siyosatidan keyin ketadi, GC esa pin qilingan eski digest'larni ham olib tashlashi mumkin.
