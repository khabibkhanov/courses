---
n: 9
slug: image-ichida
title: "Image ichida: manifest, config, layer va sha256 digest"
summary: "Image bitta fayl emas, balki digest'lar bilan bog'langan kichik obyektlar daraxti: index, manifest, config va layer'lar. Dars `docker save` bilan real image'ni ochadi (`oci-layout`, `index.json`, `blobs/sha256`), uch xil hash'ni ajratadi: layer blob digest'i (siqilgan baytlar), `diff_id` (siqilmagan tar) va `chainID` (qatlamlar zanjiri), va chainID'ni containerd snapshot nomlari bilan solishtirib tasdiqlaydi. Laboratoriyada bitta fayl o'zgarishi qaysi digest'larni o'zgartirishi, `history` va `empty_layer` hamda o'chirilgan fayl layer'da qolishi ko'rsatiladi. Mashqda `diff_id`lardan `chainID` zanjiri hisoblanadi."
duration: 65
sources:
  - id: oci-manifest
    note: "Manifest tuzilishi: config va layers descriptor'lari, mediaType, annotations, artifactType"
  - id: oci-config
    note: "Image config: architecture, os, config (Env, Cmd, WorkingDir, User), rootfs.diff_ids, history va empty_layer"
  - id: oci-layer
    note: "Layer changeset: tar, whiteout (.wh.), opaque (.wh..wh..opq), DiffID va ChainID hisoblash"
  - id: oci-descriptor
    note: "Descriptor'dagi digest algoritmi (sha256), size va ularni tekshirish qoidasi"
quiz:
  - q: "`docker pull` chiqishida 4 ta layer'dan uchtasi `Already exists`, bittasi yuklandi. CI'da faqat `server.js` bir qatori o'zgargan edi. Bu nimani anglatadi?"
    options:
      - "Docker layer ichida qator darajasidagi diff qo'llab, o'zgargan qatorni yuklaydi"
      - "Digest'i bir xil layer'lar allaqachon bor, o'zgargan `COPY` layer'i yangi blob"
      - "Registry layer'larni ixtiyoriy tartibda yuborgani uchun uchtasi keyinroq keladi"
      - "Uchta layer boshqa image'dan olingan, shuning uchun ularning tarkibi eskirgan bo'lishi mumkin"
    answer: 1
    explain: "Layer'lar o'zgarmas va tarkib bo'yicha adreslanadi. Fayl o'zgarsa, shu fayl turgan layer butunlay yangi tar va yangi digest bo'ladi (qatlam ichida qator darajasidagi diff yo'q). O'zgarmagan layer'lar digest'i bir xil bo'lgani uchun qayta yuklanmaydi."
  - q: "Registry'dagi layer blob'ining `sha256sum`'i manifest'dagi digest'ga teng, lekin config'dagi `diff_id` boshqa. Bu xatomi?"
    options:
      - "Ha: ikkala qiymat bir xil baytlarning xeshi bo'lishi kerak, demak image buzilgan"
      - "Yo'q: `diff_id` har build'da tasodifiy beriladigan identifikator, xesh emas"
      - "Ha: farq zstd siqishda chiqishi mumkin, gzip'da ikkala qiymat teng bo'lishi shart"
      - "Yo'q: biri siqilgan blob'ning, `diff_id` siqilmagan tar'ning xeshi"
    answer: 3
    explain: "Manifest layer digest'i uzatiladigan baytlarni tekshiradi (siqilgan blob). `diff_id` fayl tizimi tarkibini (siqilmagan tar) belgilaydi. Siqish gzip yoki zstd bo'lishidan va sozlamasidan qat'i nazar, `diff_id` o'zgarmaydi, blob digest'i esa o'zgaradi. Shuning uchun layer identifikatori sifatida `diff_id` ishlatiladi."
  - q: "Dockerfile'da `COPY .env /app/` ketidan `RUN rm /app/.env` bor. Image ishga tushganda `/app/.env` ko'rinmaydi. Xavfsizlik nuqtai nazaridan nima to'g'ri?"
    options:
      - "Xavf yo'q: `rm` faylni image'ning barcha qatlamlaridan butunlay o'chirib tashlaydi"
      - "Xavf yo'q: oldingi layer'lar build'dan keyin birlashtirilib, registry'ga yuborilmaydi"
      - "`.env` oldingi layer'da qolgan: image'ni olgan har kim uni o'sha layer'dan o'qiy oladi"
      - "Xavf `docker history`da: fayl mazmuni faqat o'sha buyruq matnida ko'rinib qoladi"
    answer: 2
    explain: "Layer o'zgarmas: keyingi layer oldingisini tahrirlay olmaydi, faqat ustiga whiteout (`.wh.<nom>`) qo'yadi. Birlashtirilgan ko'rinishda fayl yo'q, lekin oldingi layer'ning tar'i hamma baytlari bilan registry'da va har pull qilgan mashinada qoladi. Secret'lar build secret mount (`RUN --mount=type=secret`) yoki multi-stage orqali berilishi kerak."
  - q: "`docker images` chiqishidagi `IMAGE ID` va CI log'idagi `sha256:7cdde3e4...` ikkala qiymat ham image'ni aniqlaydi. Containerd image store ishlatadigan Docker 29'da `IMAGE ID` nimaga teng?"
    options:
      - "Eng yuqori descriptor'ning (index) digest'iga"
      - "Eng pastdagi layer'ning `diff_id` xeshiga"
      - "Barcha layer digest'larining umumiy xeshiga"
      - "Config blob digest'iga, klassik store kabi"
    answer: 0
    explain: "Containerd image store'da image ID image nomi ishora qilayotgan eng yuqori obyektning digest'i: multi-platform index bo'lsa index'niki. Klassik Docker store'da bu config digest'i edi. Bu kuzatuv shu muhitda `docker save` bilan tasdiqlangan: `index.json`dagi digest `docker image inspect` Id'iga teng."
  - q: "Ikki layer'ning `diff_id`lari bir xil, lekin ular turli image'larda turli parent'lar ustida. Containerd ularni bitta snapshot sifatida qayta ishlatadimi?"
    options:
      - "Ha: snapshot nomi `diff_id` bo'lgani uchun bir xil `diff_id` bitta snapshot'ni bildiradi"
      - "Yo'q: snapshot nomi parent zanjiriga ham bog'liq bo'lgan `chainID` bo'yicha beriladi"
      - "Ha, lekin ikkala image bir xil registry'dagi bir xil repository'dan tortilgan bo'lsa"
      - "Yo'q: containerd har image uchun barcha snapshot'larni alohida nusxada ochib saqlaydi"
    answer: 1
    explain: "Layer o'z changeset'ini parent'ning ustida qo'llaydi, natijaviy fayl tizimi parent'ga ham bog'liq. Shuning uchun diskdagi snapshot kaliti chainID: zanjirdagi barcha pastki layer'lar bir xil bo'lsagina qayta ishlatiladi. Pastki layer farq qilsa, ustidagilar bir xil `diff_id`ga ega bo'lsa ham alohida snapshot."
  - q: "Image'dagi `history` ro'yxatida `ENV PORT=3000` va `CMD [...]` yozuvlari `empty_layer: true`. Bu nimani bildiradi?"
    options:
      - "Bu instruksiyalar oldingi layer'lardagi fayllarni o'chirib, natijada bo'sh layer qoldirgan"
      - "Har biri bo'sh tar layer yaratgan, u `rootfs.diff_ids` ro'yxatiga ham qo'shilgan"
      - "Ular faqat config metama'lumotini o'zgartirgan, fayl tizimi layer'i yaratilmagan"
      - "Bu qadamlar build keshidan olingan, shuning uchun ular uchun layer qayta yig'ilmagan"
    answer: 2
    explain: "`ENV`, `CMD`, `WORKDIR` (katalog allaqachon bo'lsa) kabi instruksiyalar config'ni o'zgartiradi, fayl o'zgarishi bo'lmagani uchun layer yo'q. `history` build'ning to'liq hikoyasi, `diff_ids` esa haqiqiy layer'lar ro'yxati, shuning uchun history yozuvlari layer'lardan ko'p bo'lishi mumkin."
task:
  title: "diff_id'lardan chainID zanjirini hisoblash"
  prompt: |
    `chainIds(diffIds)` funksiyasini yozing. Kirishda config'dagi `rootfs.diff_ids` (`"sha256:<hex>"` qatorlar, pastdan yuqoriga), chiqishda har prefiks uchun `chainID` ro'yxati (xuddi shu uzunlikda).

    OCI image-spec qoidasi:
    - birinchi layer: `chainID = diffId`;
    - keyingilari: `chainID(n) = "sha256:" + sha256hex(chainID(n-1) + " " + diffId(n))`, bunda `" "` bitta bo'shliq, xesh esa `sha256:` prefiksi bilan birga qatorning o'zidan hisoblanadi.

    `ops.sha256(matn)` hex qaytaradi. Starter har `diff_id`ni alohida xeshlaydi va zanjirni hisobga olmaydi. Testlar bu muhitda real `docker image inspect` va containerd snapshot nomlari bilan tasdiqlangan qiymatlarni va boshqa kirishlarni tekshiradi.
  lang: ts
  starter: |
    // diff_id'lar -> chainID'lar (pastdan yuqoriga).
    function chainIds(diffIds: string[]): string[] {
      // TODO: birinchisi o'zi, keyingilari sha256(oldingi_chain + " " + diff_id)
      return diffIds.map((d) => "sha256:" + ops.sha256(d));
    }

    const diffs = [
      "sha256:fdc5834cb53a4bde074c41b5baf85f9d5cece29df379fecafea8c396ba8c29d9",
      "sha256:2f8d0669c44ab98f2cce32bd0360d45c5fc28e2fe31690749939e548def2142b",
    ];
    console.log(chainIds(diffs).map((c) => c.slice(0, 19)));
  solution: |
    // diff_id'lar -> chainID'lar (pastdan yuqoriga).
    function chainIds(diffIds: string[]): string[] {
      const out: string[] = [];
      for (const d of diffIds) {
        out.push(out.length === 0 ? d : "sha256:" + ops.sha256(out[out.length - 1] + " " + d));
      }
      return out;
    }

    const diffs = [
      "sha256:fdc5834cb53a4bde074c41b5baf85f9d5cece29df379fecafea8c396ba8c29d9",
      "sha256:2f8d0669c44ab98f2cce32bd0360d45c5fc28e2fe31690749939e548def2142b",
    ];
    console.log(chainIds(diffs).map((c) => c.slice(0, 19)));
  solutionNotes: |
    - Zanjir ketma-ket: har chainID oldingisiga bog'liq, shuning uchun `reduce` yoki oldingi natijani saqlovchi sikl kerak, `map` bilan mustaqil hisoblab bo'lmaydi.
    - Xeshlanadigan matn `"sha256:..." + " " + "sha256:..."`, ya'ni ikkala qiymat prefiksi bilan va ular orasida bitta bo'shliq. Prefiksni tashlab yuborish yoki bo'shliqni unutish butunlay boshqa xesh beradi.
    - Birinchi layer uchun xeshlash yo'q: uning chainID'i `diff_id`ning o'zi. Shuning uchun bitta layer'li image'da snapshot nomi config'dagi `diff_id`ga teng.
    - Parent boshqa bo'lsa, bir xil `diff_id` boshqa chainID beradi: shu sababli bir xil layer turli image'larda faqat pastki zanjir ham bir xil bo'lsa qayta ishlatiladi.
  checklist:
    - "Birinchi chainID diff_id'ning o'zi"
    - "Keyingilari oldingi chainID va diff_id'dan, orasida bitta bo'shliq, sha256: prefiksi bilan hisoblanadi"
    - "Natija kirish bilan bir xil uzunlikda va tartibda"
    - "Bo'sh ro'yxatda bo'sh ro'yxat qaytadi"
---

## Muammo

Kechagi deploy'dan keyin ikki node'da `ingest-api:1.4.0` teg bilan ishlayotgan image'lar turlicha xatti-harakat qilmoqda. Birinchi node'da yangi endpoint bor, ikkinchisida yo'q. Jamoa avval "ikkalasi ham `1.4.0`" deb o'ylaydi: teg bir xil. Lekin teg faqat nom, u har pull'da boshqa image'ga ishora qilishi mumkin (12-darsda). Image'ni aniq aniqlash va ikki node'da bir xil ekanini isbotlash uchun uning ichidagi digest'lar kerak.

Boshqa tomondan, `docker pull` chiqishida bir nechta qator `Already exists` deydi va faqat bittasi yuklanadi. CI'da bir qator `server.js` o'zgardi, lekin registry'ga 3.8 MB emas, kichik layer ketdi. Nima uchun bitta layer qayta yuklanadi, boshqalari yo'q? Nega layer'ni ketma-ket tartibda qo'yadi? Nega `COPY .env` va keyin `RUN rm .env` secret'ni image'da qoldiradi? Bularning hammasi bitta javobga keladi: image qanday obyektlardan iborat va ular digest'lar bilan qanday bog'langan. Bu dars 8-darsdagi tushunchalarni ichidan ochadi.

## Asosiy g'oya

Image yagona fayl emas, balki obyektlar daraxti. Har obyekt o'zining xeshi bilan nomlanadi va yuqoridagi obyekt unga digest bilan ishora qiladi:

```mermaid
flowchart TD
  IDX["index (digest: 7cdde3...)"] --> M1["manifest linux/amd64"]
  IDX --> M2["attestation manifest (unknown/unknown)"]
  M1 --> CFG["config: Env, Cmd, rootfs.diff_ids, history"]
  M1 --> L1["layer 1 (tar+gzip)"]
  M1 --> L2["layer 2"]
  M1 --> L3["layer 3"]
  M1 --> L4["layer 4"]
  CFG -. "diff_ids[i] = xesh(siqilmagan layer i)" .-> L1
```

Tuzilma Merkle daraxtiga o'xshaydi: pastdagi bitta bayt o'zgarsa, uning digest'i, uni tasvirlovchi manifest'ning digest'i va undan yuqoridagi index'ning digest'i ham o'zgaradi. Shuning uchun digest'ni solishtirish butun image'ni solishtirishga teng: ikki node'da `ingest-api@sha256:...` bir xil bo'lsa, ichidagi har bayt bir xil.

### Uch xil xesh

Layer uchun bir-biriga o'xshash, lekin farqli uch xesh bor, ularni ajratish darsning asosiy qismi:

| Nom | Nimaning xeshi | Qayerda yoziladi | Nima uchun |
|---|---|---|---|
| layer digest | uzatiladigan (siqilgan) blob baytlari | manifest `layers[].digest` | blob'ni yuklash, tekshirish va dedup |
| `diff_id` | siqilmagan tar baytlari | config `rootfs.diff_ids[]` | siqish usulidan mustaqil layer identifikatori |
| `chainID` | pastdagi barcha layer'lar va shu layer | hisoblanadi, saqlanmaydi (snapshot kaliti) | fayl tizimi holatining identifikatori |

Siqish deterministik emas: bir xil tar gzip darajasi yoki kutubxonasiga qarab boshqa baytlarga siqiladi, shuning uchun siqilgan blob digest'i layer mazmunini to'liq aniqlamaydi. Shu sababli config'da siqilmagan tar xeshi (`diff_id`) alohida turadi: runtime layer'ni ochgandan keyin natijani `diff_id` bilan solishtirib tekshiradi.

`chainID` qoidasi image-spec'dan: birinchi layer uchun `chainID = diff_id`, keyingilari uchun `chainID(n) = SHA256(chainID(n-1) + " " + diff_id(n))`. Sabab: layer o'z changeset'ini parent ustida qo'llaydi, natija parent'ga ham bog'liq, shuning uchun disk snapshot'ining kaliti zanjir bo'yicha bo'lishi kerak. Bir xil `diff_id` turli parent ustida alohida snapshot beradi.

### Config va history

Config JSON'i image'ning "pasporti": `architecture`, `os`, `config` (`Env`, `Cmd`, `Entrypoint`, `WorkingDir`, `User`, `ExposedPorts`, `Labels`, `StopSignal`), `rootfs` (`type: layers` va `diff_ids`) va `history`. `history` build'ning hikoyasi: har instruksiya uchun yozuv (`created_by`, `created`, `comment`). Fayl tizimini o'zgartirmagan instruksiyalar (`ENV`, `CMD`, `LABEL`, mavjud katalogga `WORKDIR`) layer yaratmaydi va `empty_layer: true` bilan belgilanadi. Natijada `history` yozuvlari soni layer'lar sonidan ko'p bo'lishi mumkin va ularni moslash faqat `empty_layer` bo'lmagan yozuvlar bo'yicha bo'ladi.

## Chuqurroq: digest hisoblash va layer ichi

**Digest aniq baytlardan hisoblanadi.** Descriptor `digest` va `size` maydonlari hujjatning aynan serializatsiya qilingan baytlariga tegishli. JSON'ni qayta formatlash (bo'shliq, kalit tartibi) digest'ni o'zgartiradi, shuning uchun registry manifest'ni klient yuborgan baytlarda saqlaydi va qaytaradi. Aynan shu sababli manifest'ni "qayta yozib" saqlab bo'lmaydi. Laboratoriya modeli ham kanonik JSON ishlatib, digest'ni baytlardan hisoblaydi.

**Image ID.** Klassik Docker store'da `IMAGE ID` config digest'i edi. Docker 29'ning containerd image store'ida esa image nomi ishora qilgan eng yuqori obyektning digest'i: ko'p platformali image uchun index digest'i. Ikkala holda ham qiymat tarkibdan kelib chiqadi va tarkib o'zgarsa o'zgaradi. Quyidagi real chiqishda `docker image inspect` Id'si saqlangan `index.json`dagi digest bilan mos kelishini ko'rasiz.

**Layer ichi: tar va whiteout.** Layer oddiy tar arxiv, tarkibi o'zgarishlar to'plami (changeset). Yangi yoki o'zgargan fayl to'liq yoziladi (qator darajasida diff yo'q: 1 bayt o'zgargan 100 MB fayl to'liq yangi nusxa). O'chirilgan fayl `.wh.<nom>` nomli bo'sh fayl bilan belgilanadi (whiteout), katalogni to'liq almashtirish esa `.wh..wh..opq` bilan (opaque). Whiteout pastdagi layer'larni tahrirlamaydi: ular yashiriladi, xolos. Overlayfs buni qanday qo'llashi 10-darsda.

**Tar mtime va reproducibility.** Layer tar'ida fayllarning o'zgarish vaqti (mtime) yoziladi. Bir xil Dockerfile'ni ikki marta yig'sangiz, yangi yaratilgan fayllarning vaqti boshqacha bo'ladi va layer digest'i ham. Shuning uchun "bir xil source = bir xil digest" avtomatik bajarilmaydi, buning uchun build'ni qayta ishlab chiqariladigan qilish kerak (23-dars).

**Hajm.** Image'ning registry'dagi hajmi manifest'dagi layer `size`lari yig'indisi (siqilgan). Diskda ochilgan hajm esa ancha katta (quyida 3.8 MB siqilgan layer 8.6 MB tar bo'lib ochiladi). `docker images` ikkinchisini ko'rsatadi, ya'ni pull qilish vaqtini emas.

## Misol: real image'ni ochamiz

Kichik image yig'amiz: `alpine:3.22` ustiga uchta instruksiya (`COPY`, `RUN` ichida fayl yaratish va o'chirish, `ENV`/`CMD`):

```bash
mkdir -p /tmp/l9/ctx && cd /tmp/l9/ctx
printf 'FROM l7-alpine:3.22\nWORKDIR /app\nCOPY server.js .\nRUN echo "ingest-api" > /app/NAME && rm /etc/motd\nENV PORT=3000\nCMD ["sh", "-c", "cat /app/NAME"]\n' > Dockerfile
echo 'console.log("ingest-api")' > server.js
docker build -q -t l9-api:1 .
```

```text
sha256:7cdde3e4dfbf282ce85ff38d607ad1ddcb2cf0cb9eb47f08b782c46193db71e2
```

`-q` rejimida build faqat image ID'sini chop etadi. Endi `docker save` bilan uni OCI layout sifatida diskka yozamiz va ochamiz:

```bash
cd /tmp/l9 && docker save l9-api:1 -o api.tar && rm -rf x && mkdir x && tar xf api.tar -C x && cd x
cat oci-layout; echo
jq -c '.manifests[] | {mediaType, digest: .digest[0:19], size}' index.json
B=blobs/sha256; ls $B | wc -l
```

```text
{"imageLayoutVersion":"1.0.0"}
{"mediaType":"application/vnd.oci.image.index.v1+json","digest":"sha256:7cdde3e4dfbf","size":856}
10
```

`index.json` bitta yozuvga ega: digest `7cdde3e4...`, aynan build chiqargan image ID. Demak, bu Docker 29'da image ID yuqori darajadagi index'ning digest'i. `blobs/sha256`da 10 ta fayl (shu image va oldingi saqlashdan qolgan bloblar). Index ichiga kiramiz:

```bash
IDX=$(jq -r '.manifests[0].digest' index.json | cut -d: -f2)
jq -c '.manifests[] | {platform: (.platform.os + "/" + .platform.architecture), digest: .digest[0:19], size}' $B/$IDX
MAN=$(jq -r '.manifests[] | select(.platform.architecture=="amd64") | .digest' $B/$IDX | cut -d: -f2)
jq -c '{config: (.config | {digest: .digest[0:19], size}), layers: [.layers[] | {mediaType: .mediaType[-8:], digest: .digest[0:19], size}]}' $B/$MAN
```

```text
{"platform":"linux/amd64","digest":"sha256:717b3ff11ddb","size":1044}
{"platform":"unknown/unknown","digest":"sha256:8e9dfc5cb8f8","size":837}
{"config":{"digest":"sha256:d2ca5530bb99","size":1577},"layers":[{"mediaType":"tar+gzip","digest":"sha256:710f3da1112f","size":3794375},{"mediaType":"tar+gzip","digest":"sha256:678b29680290","size":92},{"mediaType":"tar+gzip","digest":"sha256:e18b3e77a263","size":161},{"mediaType":"tar+gzip","digest":"sha256:639054f483fe","size":179}]}
```

Index ikkita yozuvdan: image va BuildKit'ning attestation manifest'i (8-dars). Manifest'da 4 ta layer: 3.8 MB alpine layer'i va uchta juda kichik (92, 161, 179 bayt): `WORKDIR`, `COPY` va `RUN` natijalari. Endi config:

```bash
CFG=$(jq -r .config.digest $B/$MAN | cut -d: -f2)
jq -c '{Env: .config.Env, Cmd: .config.Cmd, WorkingDir: .config.WorkingDir, diff_ids: (.rootfs.diff_ids | map(.[0:19]))}' $B/$CFG
jq -r '.history[] | "\(.created_by[0:44])\(if .empty_layer then "  (empty_layer)" else "" end)"' $B/$CFG
```

```text
{"Env":["PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin","PORT=3000"],"Cmd":["sh","-c","cat /app/NAME"],"WorkingDir":"/app","diff_ids":["sha256:fdc5834cb53a","sha256:2f8d0669c44a","sha256:800df21b3840","sha256:d4a8fe8737c8"]}
ADD alpine-minirootfs-3.22.8-x86_64.tar.gz /
CMD ["/bin/sh"]  (empty_layer)
WORKDIR /app
COPY server.js . # buildkit
RUN /bin/sh -c echo "ingest-api" > /app/NAME
ENV PORT=3000  (empty_layer)
CMD ["sh" "-c" "cat /app/NAME"]  (empty_layer)
```

`history`da 7 yozuv, `diff_ids`da 4 ta: uchta yozuv `empty_layer`. `ENV` va `CMD` config'ni (`Env`, `Cmd`) o'zgartirgan, layer qo'shmagan. Endi uch xesh farqini ko'ramiz: manifest'dagi layer digest'i (blob nomi), haqiqiy `sha256sum` va gunzip qilingan tar'ning xeshi:

```bash
for L in $(jq -r '.layers[].digest' $B/$MAN | cut -d: -f2); do
  printf 'blob=%s sha256sum=%s gunzip=%s bytes=%s\n' "${L:0:12}" "$(sha256sum $B/$L | cut -c1-12)" "$(zcat $B/$L | sha256sum | cut -c1-12)" "$(zcat $B/$L | wc -c)"
done
```

```text
blob=710f3da1112f sha256sum=710f3da1112f gunzip=fdc5834cb53a bytes=8587264
blob=678b29680290 sha256sum=678b29680290 gunzip=2f8d0669c44a bytes=1536
blob=e18b3e77a263 sha256sum=e18b3e77a263 gunzip=800df21b3840 bytes=2560
blob=639054f483fe sha256sum=639054f483fe gunzip=d4a8fe8737c8 bytes=3584
```

Blob'ning `sha256sum`i manifest'dagi digest'ga teng (blob nomi ham shu). Gunzip qilingan tar'ning xeshi esa config'dagi `diff_ids` bilan bir-bir mos: `fdc5834c...`, `2f8d0669...` va hokazo. Birinchi layer 3.8 MB siqilgan, 8.6 MB tar sifatida ochiladi. Oxirgi layer'ning ichida whiteout bor:

```bash
zcat $B/639054f483feee19f70f58ded260b32c28e73de9a78b28a0fe94b0181c679222 | tar tvf - | awk '{print $1, $6}'
```

```text
drwxr-xr-x app/
-rw-r--r-- app/NAME
drwxr-xr-x etc/
---------- etc/.wh.motd
```

`RUN ... && rm /etc/motd` layer'ida yangi `/app/NAME` va `etc/.wh.motd` whiteout fayli bor: alpine layer'idagi `/etc/motd` o'chirilmagan, faqat ustiga whiteout qo'yilgan. Nihoyat `chainID`: docker `RootFS.Layers` (ya'ni `diff_ids`)dan zanjirni hisoblab, containerd snapshot nomlari bilan solishtiramiz:

```bash
D=($(docker image inspect l9-api:1 -f '{{range .RootFS.Layers}}{{.}} {{end}}'))
chain=${D[0]}; echo "1 ${chain:0:19}"
for i in 1 2 3; do chain=sha256:$(printf '%s %s' "$chain" "${D[$i]}" | sha256sum | cut -c1-64); echo "$((i+1)) ${chain:0:19}"; done
ctr -a /run/docker/containerd/containerd.sock -n moby snapshots ls 2>/dev/null | awk '$NF=="Committed" && $1 ~ /^sha256:(fdc5834|42222a5|1c9222d|fdb7a3d)/ {print substr($1,1,19), "parent=" (NF==2 ? "-" : substr($2,1,19))}' | sort -k2
```

```text
1 sha256:fdc5834cb53a
2 sha256:42222a53a0cb
3 sha256:1c9222dc928b
4 sha256:fdb7a3dfde85
sha256:fdc5834cb53a parent=-
sha256:fdb7a3dfde85 parent=sha256:1c9222dc928b
sha256:1c9222dc928b parent=sha256:42222a53a0cb
sha256:42222a53a0cb parent=sha256:fdc5834cb53a
```

Qo'lda hisoblangan to'rtta `chainID` containerd'dagi committed snapshot kalitlari bilan to'liq mos va snapshot'larning `parent` zanjiri aynan layer tartibini takrorlaydi. Demak, diskdagi snapshot nomi image-spec formulasidan kelib chiqadi.

### Laboratoriya: bitta fayl qaysi digest'larni o'zgartiradi

Laboratoriya modelida uch layer'li image yig'ib, so'ng faqat `server.js` mazmunini o'zgartiramiz. Model layer'lari siqilmagan, shuning uchun bu yerda layer digest'i `diff_id`ga teng (real tizimda ular farq qiladi, yuqorida ko'rdik). Qolgan hamma qoida bir xil:

```ops run
const l1 = ops.oci.layer({ "/bin/busybox": { content: "ELF", mode: 0o755, size: 808712 }, "/etc/passwd": "root:x:0:0::/root:/bin/sh\n" });
const l2 = ops.oci.layer({ "/app/package.json": '{"name":"ingest-api"}\n', "/app/node_modules/fastify/index.js": { content: "x", size: 120000 } });
const history = [{ created_by: "ADD alpine-minirootfs.tar.gz /" }, { created_by: "COPY package.json /app/" }, { created_by: "COPY server.js /app/" }, { created_by: 'CMD ["node","server.js"]', empty_layer: true }];
const mk = (src: string) => ops.oci.image({ layers: [l1, l2, ops.oci.layer({ "/app/server.js": src })], config: { Cmd: ["node", "server.js"], WorkingDir: "/app" }, history });
const v1 = mk("console.log('v1')\n"), v2 = mk("console.log('v2')\n");
console.log("diff_ids:", (v1.config as any).rootfs.diff_ids.map(ops.short).join(" "));
console.log("config digest = config baytlarining xeshi:", v1.configDigest === ops.digest(v1.configBytes), "| image ID = config digest:", v1.id === v1.configDigest);
const row = (n: string, a: string, b: string) => ({ obyekt: n, v1: ops.short(a), v2: ops.short(b), bir_xil: a === b });
ops.table([
  row("layer 1", v1.layers[0].digest, v2.layers[0].digest),
  row("layer 2", v1.layers[1].digest, v2.layers[1].digest),
  row("layer 3", v1.layers[2].digest, v2.layers[2].digest),
  row("config", v1.configDigest, v2.configDigest),
  row("manifest", v1.manifestDigest, v2.manifestDigest),
]);
ops.oci.history(v1);
```

```text
diff_ids: b5e8c1fa5b82 e38c7e5dd1b4 b7b1831e10d1
config digest = config baytlarining xeshi: true | image ID = config digest: true
 obyekt   | v1           | v2           | bir_xil
----------+--------------+--------------+---------
 layer 1  | b5e8c1fa5b82 | b5e8c1fa5b82 | true
 layer 2  | e38c7e5dd1b4 | e38c7e5dd1b4 | true
 layer 3  | b7b1831e10d1 | 155b5b57b221 | false
 config   | dfd1f2375ed6 | fbe08400a8ce | false
 manifest | 31aeec0f6746 | d4ffaa276759 | false
IMAGE          CREATED   CREATED BY                       SIZE     COMMENT
dfd1f2375ed6   N/A       CMD ["node","server.js"]         0B
<missing>      N/A       COPY server.js /app/             12.3kB
<missing>      N/A       COPY package.json /app/          143kB
<missing>      N/A       ADD alpine-minirootfs.tar.gz /   827kB
```

Bitta fayl o'zgardi, lekin uchta digest o'zgardi: o'zgargan layer, config (uning `diff_ids`i endi boshqa) va manifest. Pastdagi ikkita layer bir xil qoldi: registry'ga faqat yangi layer, config va manifest yuboriladi (12-darsda push'da ko'ramiz). Modelda image ID config digest'iga teng (klassik Docker store), Docker 29 containerd store'da esa yuqori obyektning digest'i, yuqoridagi real chiqishda ko'rdingiz. `history`dagi `<missing>` qatorlari oraliq qatlamlarning alohida image ID'si yo'qligini bildiradi, `CMD` yozuvi esa layer yaratmagan (hajmi 0B).

Endi o'chirish haqidagi xavfli tasavvurni tekshiramiz. Birinchi layer'da `.env` bor, ikkinchisi uni `rm` bilan o'chiradi:

```ops run
const src = ops.oci.layer({ "/app/server.js": "console.log('ok')\n", "/app/.env": "DATABASE_URL=postgres://admin:s3cret@db/ingest\n" });
const rm = ops.oci.layer({ "/app/.env": { whiteout: true } });
const img = ops.oci.image({ layers: [src, rm], config: { Cmd: ["node", "server.js"] } });
const merged = ops.overlay.merge(img.layers);
console.log("ishga tushgan konteynerda /app/.env:", merged.has("/app/.env") ? "bor" : "yo'q");
console.log("2-layer tar'i:", ops.oci.untar(img.layers[1].bytes).map((e) => e.type + " " + e.path).join(", "));
const leaked = ops.oci.untar(img.blobs.get(img.layers[0].digest)!).find((e) => e.path === "/app/.env");
console.log("1-layer blob'ini ochgan kishi o'qiydi:", leaked?.content.trim());
```

```text
ishga tushgan konteynerda /app/.env: yo'q
2-layer tar'i: dir /app, whiteout /app/.env
1-layer blob'ini ochgan kishi o'qiydi: DATABASE_URL=postgres://admin:s3cret@db/ingest
```

Konteyner ichida fayl ko'rinmaydi, lekin layer 1 bloblari registry'dan yuklangan har bir mashinada turadi va oddiy `tar` bilan ochiladi. Whiteout faqat birlashtirilgan ko'rinishdan yashiradi.

### Mashq: chainID zanjiri

Containerd'ning snapshot kalitlarini o'zingiz hisoblang. Starter har `diff_id`ni alohida xeshlaydi, zanjirni hisobga olmaydi:

```ops run
// diff_id'lar -> chainID'lar (pastdan yuqoriga).
function chainIds(diffIds: string[]): string[] {
  // TODO: birinchisi o'zi, keyingilari sha256(oldingi_chain + " " + diff_id)
  return diffIds.map((d) => "sha256:" + ops.sha256(d));
}

const diffs = [
  "sha256:fdc5834cb53a4bde074c41b5baf85f9d5cece29df379fecafea8c396ba8c29d9",
  "sha256:2f8d0669c44ab98f2cce32bd0360d45c5fc28e2fe31690749939e548def2142b",
];
console.log(chainIds(diffs).map((c) => c.slice(0, 19)));
```

```ops test
const real = [
  "sha256:fdc5834cb53a4bde074c41b5baf85f9d5cece29df379fecafea8c396ba8c29d9",
  "sha256:2f8d0669c44ab98f2cce32bd0360d45c5fc28e2fe31690749939e548def2142b",
  "sha256:800df21b38401dd4c877b9cb4582cd9410d79863f8e6d0ef6a00fcf147c8f58a",
  "sha256:d4a8fe8737c86d273798ffe3dde1eef0c9ba2116c6901f3fc0f5a322c5e0944d",
];
check("real image: 2-chainID containerd snapshot nomiga teng", () => chainIds(real)[1] === "sha256:42222a53a0cb74ffb79bd9d3f8dd993437b928d3bae0cc88d30747b28f7016dd");
check("real image: 3- va 4-chainID", () => chainIds(real)[2].startsWith("sha256:1c9222dc928b") && chainIds(real)[3].startsWith("sha256:fdb7a3dfde85"));
check("birinchi chainID diff_id'ning o'zi", () => chainIds(real)[0] === real[0]);
check("natija kirish bilan bir xil uzunlikda, bo'sh kirish", () => chainIds(real).length === 4 && chainIds([]).length === 0);
check("boshqa kirish: formula qo'lda", () => {
  const a = "sha256:" + ops.sha256("a"), b = "sha256:" + ops.sha256("b");
  return chainIds([a, b])[1] === "sha256:" + ops.sha256(a + " " + b);
});
check("bir xil diff_id boshqa parent ustida boshqa chainID", () => {
  const x = "sha256:" + ops.sha256("x"), p = "sha256:" + ops.sha256("p"), q = "sha256:" + ops.sha256("q");
  return chainIds([p, x])[1] !== chainIds([q, x])[1];
});
```

## Qachon qo'llamaslik kerak

- **Teg yoki Image ID'ga identifikator sifatida tayanmang.** Teg o'zgaruvchan. `IMAGE ID` esa Docker store turiga bog'liq (config yoki index digest'i): ikki turli Docker'da bir xil image turli ID ko'rsatadi. Image'ni aniqlash uchun registry'dagi manifest yoki index digest'i (`@sha256:...`) kerak.
- **`diff_id` va layer digest'ini aralashtirmang.** Registry'da blob'ni qidirish manifest'dagi digest bilan, rootfs'ni tekshirish va snapshot qidirish `diff_id`/`chainID` bilan bo'ladi. Skriptda biri o'rniga ikkinchisini ishlatsangiz hech narsa topilmaydi.
- **Layer'da secret saqlamang.** O'chirish whiteout xolos, bayt layer'da qoladi. Build'da secret mount (`RUN --mount=type=secret`) yoki multi-stage ishlating (19 va 20-darslar). Allaqachon yuborilgan image'dagi secret'ni almashtirish kerak: image'ni qayta yuborish yetarli emas.
- **Reproducibility'ni kutmang.** Bir xil Dockerfile bir xil digest bermaydi: tar ichidagi vaqt va siqish farqi digest'ni o'zgartiradi. Image'larning "o'zgarmaganini" digest bo'yicha emas, build'ning reproducible sozlamalari bilan tekshiring (23-dars).
- **Ko'p layer foydali emas.** Layer soni storage driver va kernel tomonidan chegaralangan va har layer metadata va qidirish narxini qo'shadi. Layer'larni mazmun bo'yicha (kam o'zgaradigan pastda, tez o'zgaradigan yuqorida) tartiblash muhim, mexanik ravishda ko'paytirish emas (17-darsdan keyin).

## Production'da

- **Ikki node'dagi image'ni solishtirish.** Kubernetes pod holatida `status.containerStatuses[].imageID` haqiqiy digest'ni beradi (`kubectl get pod ... -o jsonpath=...`). Teg o'rniga shuni solishtiring. Docker'da `docker image inspect <ref> --format '{{.Id}} {{.RepoDigests}}'`.
- **Registry va lokal qiymatni solishtirish.** `docker buildx imagetools inspect <ref>` registry'dagi index digest'i va platformalarni beradi. Lokal `docker save` natijasida `index.json` bilan solishtiring.
- **Image hajmini ikki xil o'lchang.** Registry'ga yuboriladigan siqilgan hajm (manifest'dagi `size`lar yig'indisi, pull vaqtini belgilaydi) va diskdagi ochilgan hajm (`docker images`). Pull sekin bo'lsa birinchisini, disk to'lsa ikkinchisini kamaytiring.
- **Qaysi layer qo'shilganini ko'rish.** `docker history <image>` har instruksiyaning hajmini beradi: katta `COPY` yoki `RUN`ni topish uchun. Tez-tez o'zgaradigan fayllarni (`server.js`) kam o'zgaradigan layer'lardan (`node_modules`) keyin joylashtiring, shunda faqat kichik layer qayta yuklanadi.
- **Checklist:** deploy digest bo'yicha, image'da secret yo'q (layer'larni ham tekshiring), `history`da kutilmagan katta qatlam yo'q, config'dagi `User`, `Cmd` va `WorkingDir` mo'ljallangan qiymatda.

Darsda yaratilgan image va katalogni tozalaymiz:

```bash
docker rmi l9-api:1 && rm -rf /tmp/l9
```

## Xulosa

- Image index, manifest, config va layer obyektlaridan iborat daraxt, ularni digest bog'laydi. Pastdagi bitta bayt o'zgarsa, yuqoridagi hamma digest o'zgaradi: shu sababli digest butun image'ning identifikatori.
- Layer uchun uch xesh: manifest'dagi layer digest'i (siqilgan blob), config'dagi `diff_id` (siqilmagan tar) va snapshot kaliti `chainID` (parent zanjiri). Real image'da uchalasi tekshirildi.
- Layer o'zgarmas tar va qator darajasida diff yo'q: bitta faylning o'zgarishi shu layer, config va manifest digest'larini yangilaydi, pastdagi layer'lar qayta ishlatiladi va yuklanmaydi.
- `ENV`, `CMD` kabi instruksiyalar layer yaratmaydi (`empty_layer`), faqat config va `history`ni o'zgartiradi.
- O'chirilgan fayl layer'da whiteout bo'lib qoladi, asl bayt pastdagi layer'da turadi: secret'lar layer'ga tushmasligi kerak.
- Keyingi dars (10) layer'larni konteyner ichida qanday birlashtirishni ko'rsatadi: overlayfs, copy-up va whiteout.
