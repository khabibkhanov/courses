---
n: 39
slug: image-pipeline
title: "Image build va push pipeline: tag strategiyasi va promotion"
summary: "Release pipeline image'ni bir marta yig'adi, registry'ga push qiladi va keyin shu image'ni staging va production'ga o'zgartirmasdan olib o'tadi. Tag o'zgaruvchan, digest o'zgarmas: nega `latest` xavfli, `sha-<7>` va semver tag'lari, `docker/metadata-action`, `type=gha` cache, provenance va SBOM attestation, `GITHUB_TOKEN` bilan GHCR'ga push, fork PR'da push'siz build. Real lokal registry'da: bitta commit'dan ikki marta build ikki xil digest beradi, promotion esa registry ichida tag'ni ko'chiradi va digest o'zgarmaydi. Laboratoriyada Registry modeli, release workflow'ida environment tasdig'i va `needs` kontekstining chegarasi."
duration: 65
sources:
  - id: docker-gha
    note: "build-push-action, metadata-action bilan tag va label'lar, `push: ${{ github.event_name != 'pull_request' }}`, provenance va SBOM attestation, build argument'larida secret bo'lmasligi"
  - id: docker-gha-cache
    note: "`cache-from: type=gha` va `cache-to: type=gha,mode=max`, `cache-scope`, legacy cache API v1 2025-yil 15-aprelda o'chirilgani"
  - id: oci-distribution
    note: "Manifest'lar tag yoki digest bilan olinadi, `Docker-Content-Digest`, `tags/list`, tag'ning o'zgaruvchanligi, content-addressable bloblar"
quiz:
  - q: "Release workflow staging uchun image'ni build qildi, production deploy'ida esa 'xuddi shu commit' uchun yana `docker build` ishga tushadi. Nega bu xavfli, hatto Dockerfile va kod bir xil bo'lsa ham?"
    options:
      - "Ikkinchi build kesh'siz ancha sekin ishlaydi va release oynasini cho'zib yuboradi"
      - "Yangi build boshqa digest berishi mumkin: production'ga sinalmagan image tushib qoladi"
      - "Docker bir commit'dan ikkinchi build'ni eski kesh bilan majburlab, kodni yangilamaydi"
      - "Registry bir xil nomli image'ni rad etadi va production eski versiyada qolib ketadi"
    answer: 1
    explain: "Real tajribada bir xil kontekstdan ikki `--no-cache` build ikki xil digest berdi (config'dagi `created` vaqti farq qiladi, base image yoki paketlar ham o'zgarishi mumkin). Sinalgan artifact va deploy qilinadigan artifact bir bo'lishi uchun build bir marta qilinadi va digest bilan olib o'tiladi. Tezlik qo'shimcha, asosiy muammo emas; Docker va registry qayta build'ga to'sqinlik qilmaydi."
  - q: "Kubernetes manifestida `image: ghcr.io/acme/ingest-api:latest`. Ikki node bir-biridan bir soat farq bilan pod ishga tushirdi, orada `latest` ko'chirilgan. Nima bo'ladi va nima uchun bu muammo?"
    options:
      - "Ikkala pod ham yangi image oladi: kubelet ishlayotgan pod'larni tag bo'yicha yangilaydi"
      - "Ikkinchi pod rad etiladi: Deployment'dagi digest birinchi pod'niki bilan solishtiriladi"
      - "Ikkala pod bir xil image oladi: tag birinchi pull'da butun klaster uchun muzlaydi"
      - "Pod'lar turli digest'da qolishi mumkin, qaysi kod ishlayotganini tag aytmaydi"
    answer: 3
    explain: "Tag registry'da o'zgaruvchan ko'rsatkich. Node tortgan digest tag ko'chgunga qadar eskisi bo'lib qoladi (laboratoriyada node-1 va node-2 turli digest ko'rsatdi). Muammo faqat yangilanishda emas: rollback va incident paytida 'qaysi kod ishlayapti' savoliga javob yo'q. Immutable tag (`sha-<7>`) yoki digest bilan bu savol yo'qoladi."
  - q: "`production` job'i `./promote.sh ${{ needs.build.outputs.digest }}` ishlatadi, lekin `needs: staging` yozilgan (staging esa `needs: build`). Qadam nima oladi?"
    options:
      - "Bo'sh satr: `needs` kontekstida faqat bevosita bog'liq bo'lgan job'lar ko'rinadi"
      - "To'g'ri digest: `build` zanjirda bo'lgani uchun uning output'i ham meros o'tadi"
      - "Xato: GitHub noma'lum `needs.build` sababli workflow'ni ishga tushirmaydi"
      - "`staging` job'ining output'i: `needs.build` eng yaqin bog'liqlikka ko'rsatadi"
    answer: 0
    explain: "`needs.<job>.outputs` faqat `needs:` da to'g'ridan-to'g'ri ko'rsatilgan job'lar uchun mavjud; bilvosita bog'liqlik kontekstga kirmaydi. Laboratoriyada ham `needs: staging` bilan digest bo'sh chiqdi, `needs: [build, staging]` bilan to'g'ri qiymat keldi. Bunday xato jim o'tadi va noto'g'ri deploy buyrug'iga olib keladi."
  - q: "`ingest-api:1.4.2` tag'i registry'ga ikki marta push qilindi: ikkinchisida boshqa image. Registry (OCI distribution) nima qiladi?"
    options:
      - "Ikkinchi push'ni rad etadi, chunki standart bo'yicha tag bir marta yoziladi"
      - "Ikkala image'ni `1.4.2` ostida saqlaydi va pull'da platformaga qarab birini beradi"
      - "Tag yangi digest'ga ko'chadi, eski manifest esa tag'siz qoladi"
      - "Eski manifest va uning layer'larini push paytidayoq darhol o'chirib tashlaydi"
    answer: 2
    explain: "Spetsifikatsiyada tag manifest digest'iga ko'rsatkich: yangi push uni almashtiradi. Immutable tag'lar registry'ning qo'shimcha sozlamasi (masalan GHCR yoki ECR'da), standart xatti-harakat emas. Eski manifest esa bloblari bilan GC'gacha qoladi (laboratoriyada `gc({ deleteUntagged: true })` bilan ko'rsatilgan)."
  - q: "Fork'dan kelgan PR'da image build qilinadi. Qaysi sozlama to'g'ri?"
    options:
      - "`push: true` doim, chunki PR image'i registry'da turmasa testlab bo'lmaydi"
      - "`push: ${{ github.event_name != 'pull_request' }}`: PR'da image faqat build qilinadi"
      - "`push: true` va `permissions: packages: write` bilan fork token'iga huquq berish"
      - "Fork PR'larda build'ni butunlay o'chirib, Dockerfile'ni merge'dan keyin tekshirish"
    answer: 1
    explain: "Docker hujjatidagi namuna aynan shu: PR'da push o'chiriladi. Fork'dan ishga tushganda `GITHUB_TOKEN`dan boshqa secret'lar berilmaydi va token ham faqat o'qish uchun, shuning uchun push muvaffaqiyatsiz bo'ladi, qayta urinish va yozish huquqi berish esa xavfli. PR'da build qilish esa foydali: Dockerfile xatolari merge'dan oldin ko'rinadi."
  - q: "`cache-to: type=gha,mode=max` bilan `mode=min` (default) farqi nimada?"
    options:
      - "`max` oraliq bosqich layer'larini ham keshlaydi, `min` yakuniylarini"
      - "`max` keshni maksimal siqib saqlaydi, `min` esa siqmasdan tez yozadi"
      - "`max` image'ni ham kesh bilan birga registry'ga push qiladi, `min` esa yo'q"
      - "`max` kesh hajmi limitini o'chiradi, `min` esa eski yozuvlarni tozalab turadi"
    answer: 0
    explain: "BuildKit cache export rejimlari: `min` natijaga kirgan layer'larni, `max` hamma bosqichlarning layer'larini eksport qiladi. Multi-stage Dockerfile'da (19-dars) bosqichlar oraliq bo'lgani uchun `min` ko'pincha kam foyda beradi. Kesh GitHub'ning umumiy kesh hajmi chegarasiga kiradi, shuning uchun hajmni kuzatish kerak (34-dars)."
task:
  title: "Image tag'lari: git ref'dan metadata"
  prompt: |
    `imageTags(ref, sha)` funksiyasini yozing: git ref va commit SHA'dan image tag'lari ro'yxatini (tartiblangan) qaytaradi. Qoidalar `docker/metadata-action` namunasidagi `type=semver`, `type=ref` va `type=sha` kabi:

    - har doim `sha-<SHA'ning dastlabki 7 belgisi>`;
    - `refs/tags/vX.Y.Z` (barqaror semver): `X.Y.Z`, `X.Y` va `X`;
    - `refs/tags/vX.Y.Z-rc.1` (pre-release): faqat `X.Y.Z-rc.1`, major va minor tag'lari yo'q;
    - `refs/heads/<branch>`: branch nomi, ichidagi `/` belgilari `-` ga almashtiriladi;
    - `refs/pull/<n>/merge`: `pr-<n>`;
    - semver bo'lmagan tag (`refs/tags/nightly`): faqat `sha-...`.

    `latest` bu mashqda qaytarilmaydi. Starter tag nomini oddiy kesib oladi: pre-release uchun major/minor tag'larini qo'sha olmaydi, `/` ni almashtirmaydi va PR'ni tanimaydi.
  lang: ts
  starter: |
    // docker/metadata-action'ning kichik qismi: git ref va commit SHA'dan image tag'lari.
    //   refs/tags/vX.Y.Z          -> X.Y.Z, X.Y, X (faqat barqaror semver)
    //   refs/tags/vX.Y.Z-rc.1     -> faqat X.Y.Z-rc.1 (pre-release major/minor tag olmaydi)
    //   refs/heads/<branch>       -> branch nomi, `/` o'rniga `-`
    //   refs/pull/<n>/merge       -> pr-<n>
    //   har doim                  -> sha-<SHA'ning dastlabki 7 belgisi>
    // semver bo'lmagan tag (masalan refs/tags/nightly) faqat sha-... beradi. `latest` bu mashqda yo'q.
    function imageTags(ref: string, sha: string): string[] {
      const out: string[] = [`sha-${sha.slice(0, 7)}`];
      // TODO: semver, pre-release, branch ichidagi `/` va PR holatlarini ajrating
      if (ref.startsWith("refs/heads/")) out.push(ref.slice("refs/heads/".length));
      if (ref.startsWith("refs/tags/v")) out.push(ref.slice("refs/tags/v".length));
      return out.sort();
    }

    console.log(imageTags("refs/tags/v1.4.2", "3f2a9c1d5e7b8a60412f3c9d8e7a6b5c4d3e2f10").join(", "));
    console.log(imageTags("refs/heads/main", "3f2a9c1d5e7b8a60412f3c9d8e7a6b5c4d3e2f10").join(", "));
  solution: |
    // docker/metadata-action'ning kichik qismi: git ref va commit SHA'dan image tag'lari.
    //   refs/tags/vX.Y.Z          -> X.Y.Z, X.Y, X (faqat barqaror semver)
    //   refs/tags/vX.Y.Z-rc.1     -> faqat X.Y.Z-rc.1 (pre-release major/minor tag olmaydi)
    //   refs/heads/<branch>       -> branch nomi, `/` o'rniga `-`
    //   refs/pull/<n>/merge       -> pr-<n>
    //   har doim                  -> sha-<SHA'ning dastlabki 7 belgisi>
    // semver bo'lmagan tag (masalan refs/tags/nightly) faqat sha-... beradi. `latest` bu mashqda yo'q.
    function imageTags(ref: string, sha: string): string[] {
      const out: string[] = [`sha-${sha.slice(0, 7)}`];
      const tag = ref.match(/^refs\/tags\/v?(\d+)\.(\d+)\.(\d+)(-[0-9A-Za-z.-]+)?$/);
      if (tag) {
        const [, major, minor, patch, pre] = tag;
        out.push(`${major}.${minor}.${patch}${pre ?? ""}`);
        if (!pre) out.push(`${major}.${minor}`, major);
      }
      const branch = ref.match(/^refs\/heads\/(.+)$/);
      if (branch) out.push(branch[1].replace(/\//g, "-"));
      const pr = ref.match(/^refs\/pull\/(\d+)\/merge$/);
      if (pr) out.push(`pr-${pr[1]}`);
      return out.sort();
    }

    console.log(imageTags("refs/tags/v1.4.2", "3f2a9c1d5e7b8a60412f3c9d8e7a6b5c4d3e2f10").join(", "));
    console.log(imageTags("refs/heads/main", "3f2a9c1d5e7b8a60412f3c9d8e7a6b5c4d3e2f10").join(", "));
  solutionNotes: |
    - Semver tag'ni regex bilan tahlil qiling va guruhlarni ajrating: `major`, `minor`, `patch` va ixtiyoriy pre-release qismi. Pre-release bo'lsa faqat to'liq versiya (`X.Y.Z-rc.1`) qo'shiladi: barqaror major/minor tag'lari beqaror build'ga ko'chib qolmasligi kerak.
    - Branch nomida `/` Docker tag'ida mumkin emas, shuning uchun `-` ga almashtiriladi (`feature/login` -> `feature-login`).
    - Tag'lar `sha-` prefiksi bilan boshlanadi: bu `sha-3f2a9c1` kabi tag'ni boshqa tag'lardan ajratadi va digest bilan adashtirib bo'lmaydi.
    - Natijani tartiblash testlar bilan solishtirishni barqaror qiladi.
  checklist:
    - "Har holatda `sha-<7 belgi>` bor"
    - "Barqaror semver uchun `X.Y.Z`, `X.Y` va `X` qaytariladi"
    - "Pre-release faqat to'liq versiya tag'ini oladi"
    - "Branch nomidagi `/` almashtiriladi, PR uchun `pr-<n>`"
---

## Muammo

`ingest-api` jamoasi har merge'dan keyin image yig'adi. Staging'da image ishlaydi, shuning uchun juma kuni production'ga deploy qilinadi: pipeline yana `docker build` ishga tushiradi, chunki "production deploy'i alohida workflow". Ikki soat ichida `worker` navbatdan o'qishni to'xtatadi. Sababi: production build'i `npm ci` bosqichida boshqa transitive versiyani oldi (lock fayli commit qilinmagan edi) va base image ham o'sha orada yangilangan. Staging'da sinalgan image va production'da ishlayotgan image bir xil nom bilan (`ingest-api:latest`) turibdi, lekin ular turli baytlar.

Ikkinchi belgi: rollback paytida jamoa "oldingi versiyaga qaytamiz" deydi, lekin `latest` ko'chib bo'lgan, oldingi image'ning tag'i yo'q. Uchinchi belgi: uch node'dan biri `latest`ni kechqurun tortgan, qolgani ertalab, shuning uchun bitta Deployment ichida ikki xil kod ishlayapti. Hammasi bitta savolga kelib taqaladi: pipeline qaysi artifact'ni yaratdi, uni qanday nomlaymiz va muhitdan muhitga o'tkazganda aynan shu artifact o'tishini qanday kafolatlaymiz?

## Asosiy g'oya

### Bir marta build, hamma joyga bir xil artifact

Yetkazib berishning asosiy qoidasi (Continuous Delivery kitobidagi "build once"): binary yoki image bir marta yig'iladi, keyin staging, production kabi muhitlarga o'zgarmagan holda o'tkaziladi, muhitlar farqi esa faqat konfiguratsiyada (Twelve-Factor, 3-dars). Image uchun bu: build bosqichi tugagach registry'da digest paydo bo'ladi, keyingi bosqichlar faqat shu digest'ni ishlatadi.

```mermaid
flowchart LR
  C["Commit / tag"] --> B["Build (bir marta)"]
  B --> P["Push: sha-3f2a9c1 + digest"]
  P --> T["Test / scan / attest"]
  T --> S["staging: tag ko'chadi"]
  S --> A{"Tasdiq"}
  A --> PR["production: tag ko'chadi"]
```

Promotion (ko'tarish) bu yerda yangi build emas, registry ichida tag'ni shu digest'ga ko'chirish va deploy konfiguratsiyasini yangilash. Registry protokolida bu bitta `PUT /v2/<repo>/manifests/<tag>` so'rovi: bloblar qayta yuklanmaydi (12-darsda push va pull protokoli).

### Tag va digest

Tag nom, digest esa tarkibning hash'i. OCI distribution spetsifikatsiyasida manifest tag yoki digest bilan olinadi; digest manifest baytlarining SHA-256'i, shuning uchun o'zgarmas. Tag esa registry'dagi o'zgaruvchan ko'rsatkich: yangi push uni boshqa digest'ga ko'chiradi. Shuning uchun:

- `latest` yoki `main` kabi harakatlanuvchi tag deploy manifestida nimani ishga tushirishni aniq aytmaydi. Node tortgan vaqtga qarab turli digest oladi.
- Deploy uchun eng aniq ko'rsatkich digest (`image: ghcr.io/acme/ingest-api@sha256:...`). Odam o'qishi uchun qulay bo'lgani uchun odatda o'zgarmas tag (`sha-3f2a9c1` yoki `1.4.2`) ishlatiladi va qo'shimcha digest yozib qo'yiladi.
- Tag'ning o'zgarmasligi registry'ning qo'shimcha sozlamasi (immutable tags), standart emas.

### Tag strategiyasi

Odatda bitta image'ga bir nechta tag beriladi, har birining o'z vazifasi bor:

| Tag | Misol | Vazifa |
|---|---|---|
| Commit | `sha-3f2a9c1` | Aniq commit'ni izlash; hech qachon ko'chmaydi |
| Semver | `1.4.2` | Release; o'zgarmas |
| Minor/major | `1.4`, `1` | Iste'molchilar uchun ko'chib yuruvchi (kutubxona image'lari) |
| Branch | `main`, `pr-318` | Dev va preview; ko'chadi |
| Muhit | `staging`, `production` | Promotion belgisi; ko'chadi |

`docker/metadata-action` shu tag'larni git eventlaridan yasaydi: `type=semver,pattern={{version}}`, `type=sha` (prefiks `sha-`, default 7 belgi), `type=ref,event=branch` (branch nomidagi `/` ga o'xshash belgilar `-` ga almashadi) va `type=ref,event=pr` (`pr-318`). U yana OCI label'larini (`org.opencontainers.image.revision`, `.source`, `.version`) yaratadi. Hujjatga ko'ra pre-release (rc, beta) faqat `{{version}}` bilan to'liq tag oladi, `{{major}}` yoki `{{minor}}` tag'larini olmaydi, chunki ular tez-tez o'zgaradi. Default'da (`latest=auto`) semver tag'lar uchun `latest` ham beriladi: jamoa uni deploy manifestida ishlatmasligi kerak.

Label'lar image qayerdan kelganini image'ning o'zida saqlaydi: `docker inspect` yoki registry sahifasida commit va repository ko'rinadi. Incident paytida "bu image qaysi commit'dan" savoliga javob topish uchun shu yetarli.

### Pipeline'ning bo'laklari

Rasmiy Docker action'lari bilan tipik build job'i: `docker/login-action` (GHCR uchun `GITHUB_TOKEN` va job'ga `packages: write`), `docker/setup-buildx-action`, `docker/metadata-action` (tag va label'lar), `docker/build-push-action` (build va push; chiqishida `digest`). Pull request'larda push o'chiriladi: hujjat namunasi `push: ${{ github.event_name != 'pull_request' }}` ishlatadi (build tekshiriladi, lekin registry'ga hech narsa yozilmaydi va fork PR'da secret'lar kerak emas, 37-dars). Keshni `cache-from: type=gha` va `cache-to: type=gha,mode=max` bilan GitHub keshiga yoziladi (34-darsda); hujjatga ko'ra 2025-yil 15-apreldan faqat GitHub Cache service API v2 qo'llab-quvvatlanadi, eski asboblar `legacy service is shutting down` xatosini beradi.

`build-push-action` 4-versiyadan boshlab provenance attestation'ni avtomatik qo'shadi: public repository'da `mode=max`, private'da `mode=min` (hujjat bo'yicha). `sbom: true` SBOM qo'shadi (25-dars). Muhim ogohlantirish: build argument qiymatlari provenance'da ko'rinishi mumkin, shuning uchun secret'ni `--build-arg` bilan bermang, build secret'idan foydalaning (20-dars). Hujjatda Docker'ning o'zi taklif qiladigan qayta ishlatiladigan workflow (`docker/github-builder`) ham tasvirlangan: u build, cache, attestation va imzoni bitta joyda bajaradi. Quyidagi misollar alohida action'lar bilan, chunki ular ichki tuzilishni ko'rsatadi.

```yaml
jobs:
  build:
    runs-on: ubuntu-latest
    permissions: { contents: read, packages: write, id-token: write, attestations: write }
    outputs:
      digest: ${{ steps.push.outputs.digest }}
    steps:
      - uses: actions/checkout@<40-belgili-sha> # v5
      - uses: docker/setup-buildx-action@<sha> # v3
      - uses: docker/login-action@<sha> # v3
        with: { registry: ghcr.io, username: "${{ github.actor }}", password: "${{ secrets.GITHUB_TOKEN }}" }
      - id: meta
        uses: docker/metadata-action@<sha> # v5
        with:
          images: ghcr.io/acme/ingest-api
          tags: |
            type=semver,pattern={{version}}
            type=sha
      - id: push
        uses: docker/build-push-action@<sha> # v6
        with:
          push: ${{ github.event_name != 'pull_request' }}
          tags: ${{ steps.meta.outputs.tags }}
          labels: ${{ steps.meta.outputs.labels }}
          cache-from: type=gha
          cache-to: type=gha,mode=max
```

## Chuqurroq: digest'ni olib o'tish va chegara holatlar

`build-push-action` `digest` output'ini beradi. Keyingi job'lar uni `needs.build.outputs.digest` orqali oladi. Bu yerda GitHub qoidasi muhim: `needs` konteksti faqat `needs:` ro'yxatida to'g'ridan-to'g'ri yozilgan job'larni qamrab oladi. `production` faqat `needs: staging` desa, `needs.build.outputs.digest` bo'sh qaytadi va deploy buyrug'i digest'siz ishlaydi. Zanjirdagi har job o'ziga kerak job'ni aniq ko'rsatishi kerak (`needs: [build, staging]`).

Muhitlar uchun GitHub environment'lari: `staging` avtomatik, `production` required reviewers bilan to'xtab turadi (37-dars). `concurrency` bir vaqtda ikki deploy ketmasligini ta'minlaydi (33-dars).

Registry bilan bog'liq chegara holatlar:

- **Tag yozib yuborish.** Immutable tag sozlanmagan registry'da `1.4.2` ni qayta push qilish uni jimgina boshqa digest'ga ko'chiradi. Eski manifest tag'siz qoladi va registry garbage collection'ida o'chirilishi mumkin: yig'ilgan image'lardan faqat tag bilan chaqirilganlar xavfda.
- **Retention.** Har commit uchun tag va image to'planadi. Eski `sha-*` va `pr-*` tag'larni muddat bilan tozalash (GHCR, ECR, Harbor siyosati), lekin hozir production, staging va oxirgi rollback nomzodlari ishlatayotgan digest'larni saqlash kerak.
- **Multi-arch.** Multi-platform image'da tag index'ga ko'rsatadi (24-dars): promotion index digest'ini ko'chiradi, platforma manifest'larini emas.
- **Imzo va attestation'lar** image digest'iga bog'lanadi: tag ko'chsa, attestation eski digest'da qoladi. OCI 1.1 distribution'dagi referrers API ularni digest bo'yicha topishga imkon beradi.
- **Registry login'i.** GHCR uchun `GITHUB_TOKEN` yetadi, tashqi registry'lar (Docker Hub, ECR) uchun OIDC (ECR, 37-dars) yoki kam huquqli token ishlatiladi.

## Misol: laboratoriya va real registry

Birinchi navbatda real tajriba: lokal `registry:2` konteyneri (`l39-registry`), Docker 29, `buildx`. Bir commit'dan (`3f2a9c1`) ikki marta `--no-cache` bilan image yig'iladi (xuddi ikkita workflow ikki marta `docker build` qilgandek), keyin birinchi image'ni `staging` va `production` ga olib o'tiladi. Registry'dan har tag'ning `Docker-Content-Digest` qiymati olinadi.

```bash
R=127.0.0.1:5039/l39/ingest-api; SHA=3f2a9c1
docker build -q --no-cache --build-arg GIT_SHA=$SHA -t $R:sha-$SHA .
docker build -q --no-cache --build-arg GIT_SHA=$SHA -t $R:rebuild .
docker push $R:sha-$SHA | tail -1
docker push $R:rebuild | tail -1
docker buildx imagetools create -t $R:staging $R:sha-$SHA
docker buildx imagetools create -t $R:production $R:sha-$SHA
for t in sha-$SHA rebuild staging production; do
  printf "%-12s %s\n" $t "$(curl -sI -H 'Accept: application/vnd.oci.image.index.v1+json' localhost:5039/v2/l39/ingest-api/manifests/$t | tr -d '\r' | awk -F': ' 'tolower($1)=="docker-content-digest"{print $2}')"
done
docker image inspect $R:sha-$SHA --format '{{index .Config.Labels "org.opencontainers.image.revision"}} {{index .Config.Labels "org.opencontainers.image.source"}}'
```

```text
sha-3f2a9c1: digest: sha256:e594c0362d429a388bdaf9dfff2ac688396bcf84ccbd4016995b02ff2e00aee7 size: 855
rebuild: digest: sha256:01a83da6decedbc4f0d1f9fd215f6ee796fbc832d6f99e1161bc838e23fe3c15 size: 855
sha-3f2a9c1  sha256:e594c0362d429a388bdaf9dfff2ac688396bcf84ccbd4016995b02ff2e00aee7
rebuild      sha256:01a83da6decedbc4f0d1f9fd215f6ee796fbc832d6f99e1161bc838e23fe3c15
staging      sha256:e594c0362d429a388bdaf9dfff2ac688396bcf84ccbd4016995b02ff2e00aee7
production   sha256:e594c0362d429a388bdaf9dfff2ac688396bcf84ccbd4016995b02ff2e00aee7
3f2a9c1 https://github.com/acme/ingest-api
```

Bir xil Dockerfile, bir xil manba va bir xil commit ikki marta build qilinganda ikki xil digest chiqdi (`e594...` va `01a8...`): image config'ida yaratilish vaqti bor va u har build'da boshqa. Shu sababli "production uchun qayta build" sinalgan image'ni almashtiradi. `imagetools create` esa registry ichida manifest'ni ko'chirib, `staging` va `production` ni aynan `sha-3f2a9c1` digest'iga yo'naltirdi: uchalasida bir xil digest va qayta yuklash yo'q. Pastdagi oxirgi qator label'lar image'ning o'zida commit va repository'ni saqlashini ko'rsatadi. Real push chiqishi qatlam ID'larini ham yozadi, bu yerda faqat oxirgi satr qoldirildi.

Endi laboratoriya modeli. Model deterministik: bir xil kirishdan bir xil digest chiqadi (real build'dagi vaqt tamg'asi modelda yo'q: u reproducible build'ga o'xshaydi, 23-dars). Bu modelning chegarasi, real tizimda yuqoridagi natija chiqadi. Registry modelida ikki commit uchun image yig'iladi, `latest` ko'chadi va ikki node turli vaqtda pull qiladi.

```ops run
const df = "FROM node:22-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci --omit=dev\nCOPY src ./src\nCMD [\"node\", \"src/server.js\"]\n";
const base = { "package.json": JSON.stringify({ name: "ingest-api", version: "1.0.0", dependencies: { fastify: "^5.0.0" } }), "package-lock.json": "{}" };
const cache = ops.docker.cache();
const build = (code: string) => ops.docker.build(df, { ...base, "src/server.js": code }, { cache }).image;
const A = build("console.log('v1')\n"), B = build("console.log('v2')\n");
const reg = new ops.Registry({ name: "ghcr.io", latencyMs: 30, bandwidthMBps: 20 });
const repo = "acme/ingest-api";
const a = reg.push(repo, "sha-aaaaaaa", A);
reg.tag(repo, "latest", a.digest);
console.log("A push:", `${a.uploaded} blob yuklandi, ${a.seconds}s`);
// node-1 latest'ni hozir tortadi (A), keyin latest ko'chadi, node-2 tortadi (B)
const n1 = reg.pull(`${repo}:latest`);
const b = reg.push(repo, "sha-bbbbbbb", B);
reg.tag(repo, "latest", b.digest);
const n2 = reg.pull(`${repo}:latest`);
console.log("B push:", `${b.uploaded} blob yuklandi (qolgani mavjud), ${b.skipped} skip, ${b.seconds}s`);
ops.table([
  { node: "node-1 (oldin tortgan)", ":latest bo'yicha ishlayapti": ops.short(n1.digest) },
  { node: "node-2 (keyin tortgan)", ":latest bo'yicha ishlayapti": ops.short(n2.digest) },
]);
console.log("registry:", repo + ":latest ->", ops.short(reg.resolve(repo + ":latest").digest), "| sha-aaaaaaa ->", ops.short(reg.resolve(repo + ":sha-aaaaaaa").digest));
// promotion: tag ko'chirish
const before = reg.log.length;
reg.tag(repo, "staging", b.digest);
reg.tag(repo, "production", b.digest);
console.log(reg.log.slice(before).join("\n"));
console.log("tags:", reg.tags(repo).join(", "));
```

```text
A push: 9 blob yuklandi, 4.063s
B push: 2 blob yuklandi (qolgani mavjud), 7 skip, 0.42s
 node                   | :latest bo'yicha ishlayapti
------------------------+-----------------------------
 node-1 (oldin tortgan) | 51945c38a2b6
 node-2 (keyin tortgan) | 8aa8daabb1a8
registry: acme/ingest-api:latest -> 8aa8daabb1a8 | sha-aaaaaaa -> 51945c38a2b6
PUT /v2/acme/ingest-api/manifests/staging -> 201 Created
PUT /v2/acme/ingest-api/manifests/production -> 201 Created
tags: latest, production, sha-aaaaaaa, sha-bbbbbbb, staging
```

Ikkinchi push (B) faqat ikkita blob yukladi, qolgan yettitasi (base image va `npm ci` layer'lari) registry'da bor edi: build cache va registry bloblari bir xil content-addressable g'oyaga tayanadi (12 va 18-darslar). Jadvaldagi ikki node `latest` bo'yicha turli digest'da ishlayapti. Tag'ni qayta yuklamasdan ko'chirish esa faqat `PUT manifests` so'rovlaridan iborat: promotion hech qanday blob yuklamadi.

Keyingi blok to'liq release workflow'ni modelda ishga tushiradi: build, avtomatik staging va tasdiq bilan production. `docker/build-push-action` natijasi modelda `actions` orqali beriladi (digest qiymati modelniki). Tegishli joyda `needs: [build, staging]` yozilgani muhim: boshqacha bo'lsa `promote.sh` digest'siz chaqiriladi. Jadvalda ko'rinadigan tasdiq kutish vaqti (`approveAfter: 600`) modelning farazi.

```ops run
const wf = ops.ci.load(`
name: release
on: { push: { tags: ["v*.*.*"] } }
permissions: { contents: read }
jobs:
  build:
    runs-on: ubuntu-latest
    permissions: { contents: read, packages: write, id-token: write, attestations: write }
    outputs: { digest: "\${{ steps.push.outputs.digest }}" }
    steps:
      - uses: actions/checkout@v5
      - uses: docker/login-action@v3
        with: { registry: ghcr.io, username: "\${{ github.actor }}", password: "\${{ secrets.GITHUB_TOKEN }}" }
      - id: push
        uses: docker/build-push-action@v6
        with: { push: true, tags: "ghcr.io/acme/ingest-api:sha-3f2a9c1" }
  staging:
    needs: build
    runs-on: ubuntu-latest
    environment: staging
    steps:
      - run: ./promote.sh staging \${{ needs.build.outputs.digest }}
  production:
    needs: [build, staging]
    runs-on: ubuntu-latest
    environment: production
    concurrency: { group: production, cancel-in-progress: false }
    steps:
      - run: ./promote.sh production \${{ needs.build.outputs.digest }}
`);
const r = ops.ci.run(wf, {
  event: { name: "push", ref: "refs/tags/v1.4.0" },
  actions: { "docker/build-push-action": { duration: 95, outputs: { digest: "sha256:e594c0362d42" } } },
  steps: { "/promote\\.sh/": { duration: 8 } },
  environments: { staging: {}, production: { protection: { reviewers: ["lead"], approveAfter: 600 } } },
});
r.timeline();
console.log(r.conclusion, r.duration + "s");
console.log(r.job("production").steps.flatMap((s) => s.log).filter((l) => l.startsWith("./promote")).join("\n"));
```

```text
            0s                                           11m59s
build      |███████                                           | success 1m39s
staging    |       █                                          | success 10s
production |        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~█| success 10s
success 719s
./promote.sh production sha256:e594c0362d42
```

Build 1 daqiqa 41 soniya oldi, staging darhol ishladi, production esa reviewer tasdig'ini kutdi (chiziqchalar `~~~`). Production qadami `./promote.sh production sha256:e594c0362d42` ni oldi: build job'ining digest'i zanjir bo'ylab o'tdi. `needs: staging` yozilganda oxirgi qator `./promote.sh production` (digest'siz) bo'lib qolishini o'zingiz tekshirib ko'ring.

### Mashq: image tag'lari

`docker/metadata-action` namunasidagi kichik qoidalarni o'zingiz yozing: ref va SHA'dan tag'lar.

```ops run
// docker/metadata-action'ning kichik qismi: git ref va commit SHA'dan image tag'lari.
//   refs/tags/vX.Y.Z          -> X.Y.Z, X.Y, X (faqat barqaror semver)
//   refs/tags/vX.Y.Z-rc.1     -> faqat X.Y.Z-rc.1 (pre-release major/minor tag olmaydi)
//   refs/heads/<branch>       -> branch nomi, `/` o'rniga `-`
//   refs/pull/<n>/merge       -> pr-<n>
//   har doim                  -> sha-<SHA'ning dastlabki 7 belgisi>
// semver bo'lmagan tag (masalan refs/tags/nightly) faqat sha-... beradi. `latest` bu mashqda yo'q.
function imageTags(ref: string, sha: string): string[] {
  const out: string[] = [`sha-${sha.slice(0, 7)}`];
  // TODO: semver, pre-release, branch ichidagi `/` va PR holatlarini ajrating
  if (ref.startsWith("refs/heads/")) out.push(ref.slice("refs/heads/".length));
  if (ref.startsWith("refs/tags/v")) out.push(ref.slice("refs/tags/v".length));
  return out.sort();
}

console.log(imageTags("refs/tags/v1.4.2", "3f2a9c1d5e7b8a60412f3c9d8e7a6b5c4d3e2f10").join(", "));
console.log(imageTags("refs/heads/main", "3f2a9c1d5e7b8a60412f3c9d8e7a6b5c4d3e2f10").join(", "));
```

```ops test
const SHA = "3f2a9c1d5e7b8a60412f3c9d8e7a6b5c4d3e2f10";
check("barqaror semver: X.Y.Z, X.Y, X va sha", () =>
  imageTags("refs/tags/v1.4.2", SHA).join() === ["1", "1.4", "1.4.2", "sha-3f2a9c1"].join());
check("pre-release faqat to'liq versiya tag'ini oladi", () =>
  imageTags("refs/tags/v2.0.8-beta.67", SHA).join() === ["2.0.8-beta.67", "sha-3f2a9c1"].join());
check("branch main: main va sha", () => imageTags("refs/heads/main", SHA).join() === ["main", "sha-3f2a9c1"].join());
check("branch ichidagi / belgisi - ga almashadi", () =>
  imageTags("refs/heads/feature/login", SHA).includes("feature-login") && !imageTags("refs/heads/feature/login", SHA).includes("feature/login"));
check("PR: pr-<raqam>", () => imageTags("refs/pull/318/merge", SHA).join() === ["pr-318", "sha-3f2a9c1"].join());
check("semver bo'lmagan tag faqat sha beradi", () => imageTags("refs/tags/nightly", SHA).join() === "sha-3f2a9c1");
check("sha boshqa qiymatdan 7 belgi bilan qisqartiriladi", () =>
  imageTags("refs/heads/dev", "abcdef0123456789").join() === ["dev", "sha-abcdef0"].join());
```

## Qachon qo'llamaslik kerak

- **Hamma narsa uchun digest bilan deploy shart emas.** Dev muhitda `main` yoki `pr-318` tag'i qulay va to'g'ri: maqsad tezlik. Digest va immutable tag staging va production uchun.
- **Har commit'ni production'ga push qilish.** Registry hajmi, retention va xarajat (storage, trafik) o'sadi. Image'ni faqat release nomzodi uchun saqlang, PR image'larini qisqa muddatga qoldiring.
- **"Qayta build" kerak bo'lganda.** Base image'dagi zaiflik tuzatilganda yoki bog'liqlik yangilanganda yangi build kerak, lekin u yangi release kandidati sifatida (yangi SHA, yangi digest) staging'dan boshlab o'tadi, production'ga to'g'ridan-to'g'ri emas.
- **`latest` ni ishlatmaslik mutlaq emas.** Mahalliy tajriba (`docker run ingest-api`) va hujjat misollarida zararsiz. Xavf deploy manifestida va rollback rejasida.
- **Promotion tag'ni ko'chirish bilan cheklanmaydi.** GitOps (80-81-darslar) muhit repo'sida image digest'ini commit orqali yangilaydi: tag ko'chirish ham, manifest o'zgarishi ham bir xil digest'ni ko'rsatishi kerak.
- **Sozlamasiz fork PR'da push.** Fork PR secret olmaydi: push'ni o'chirish to'g'ri, "token berish" emas.

## Production'da

- Deploy manifestida har doim o'zgarmas tag yoki digest ishlating; `latest` manifestlarda lint bilan taqiqlang (`kubectl get pods -o jsonpath='{..image}'` bilan tekshiring, 118-darsda admission siyosati).
- Har image'da OCI label'lar: `org.opencontainers.image.revision`, `.source`, `.version`. Incident'da `docker inspect` yoki registry UI'da commit'ni toping.
- Pipeline digest'ni job output sifatida olib o'tsin (`needs:` ro'yxatiga qarang), deploy qadami tag emas digest'ni yozsin va log'ga chiqarsin.
- Registry'da immutable tag'larni yoqing (imkoniyat bo'lsa) va retention siyosatini belgilang: hozir ishlatilayotgan va rollback nomzodi digest'lari o'chirilmasin.
- Release image'iga provenance va SBOM qo'shing (38-dars, 25-dars) va deploy vaqtida tekshiring (118-dars).
- Build vaqtini o'lchang: `type=gha,mode=max` cache hit nisbati, `build-push-action` qadam davomiyligi (34 va 42-darslar). Cache hajmini GitHub chegarasiga nisbatan kuzating.
- Deploy tarixini yozing: har production deploy'da commit, digest va vaqt (DORA metrikalari, 1-dars).

## Xulosa

- Image bir marta yig'iladi va muhitlar bo'ylab aynan shu digest bilan o'tadi. Real tajribada bir xil commit'dan ikki build ikki xil digest berdi, shuning uchun "qayta build" sinalgan artifact'ni almashtiradi.
- Tag o'zgaruvchan ko'rsatkich, digest o'zgarmas. `latest` deploy manifestida nima ishlayotganini va rollback manzilini yo'qotadi; `sha-<7>`, semver tag'lari yoki digest ishlating.
- Promotion registry ichida tag'ni ko'chirish (`PUT manifests`) yoki deploy konfiguratsiyasidagi digest'ni yangilash: bloblar qayta yuklanmaydi.
- `docker/metadata-action` git event'laridan tag va OCI label'larini yasaydi; pre-release major/minor tag'larini olmaydi. PR'da push o'chiriladi.
- Job output'ini olib o'tish uchun `needs` ro'yxatida o'sha job bo'lishi shart: bilvosita bog'liqlik kontekstga kirmaydi.
