---
n: 98
slug: oci-runc
title: "OCI, runc va image qatlamlari"
summary: "Docker, Podman va Kubernetes ostida ikkita ochiq standart turadi: OCI image (qatlamlar, manifest, config, content-addressable blob'lar) va OCI runtime (bundle: config.json va rootfs, hayot sikli create/start/kill/delete). Dars image'ni qo'lda yig'adi (tar qatlamlar, sha256, manifest, index.json), whiteout qatlamini qo'llaydi, hosil bo'lgan rootfs'ni runc bilan ishga tushiradi va config.json defaultlarini real o'lchaydi: user namespace, seccomp va resurs chegarasi yo'q. Laboratoriyada config auditi, ChainID xossasi va qatlam qo'llash yoziladi."
duration: 65
sources:
  - id: oci-runtime
    note: "Runtime spec: bundle (config.json va root.path), lifecycle (create/start/kill/delete), state (creating, created, running, stopped) va config.json bo'limlari"
  - id: oci-image
    note: "Image spec: manifest, config (rootfs.diff_ids), layer changeset, whiteout (.wh. va .wh..wh..opq), image layout (blobs, index.json, oci-layout), DiffID va ChainID"
  - id: runc
    note: "runc: spec, create, start, run, state, kill, delete; bu mashinada runc 1.5.3 (spec 1.3.0) ishlatildi"
quiz:
  - q: "Image'ning 2-qatlamida 100 MB fayl bor, 3-qatlamda esa `rm` bilan o'chirilgan. Image registry'dagi hajmi qanday o'zgaradi?"
    options:
      - "Hajm 100 MB ga kamayadi: o'chirilgan fayl push paytida tashlab yuboriladi"
      - "Kamaymaydi: 2-qatlam blob'i o'zgarmaydi, 3-qatlamda faqat whiteout belgisi bor"
      - "Deyarli ikki barobar oshadi: 3-qatlam o'chirilgan faylning nusxasini saqlaydi"
      - "Kamayadi: registry whiteout'ni ko'rib, 2-qatlam blob'ini qayta yozib chiqadi"
    answer: 1
    explain: "Qatlam o'zgarmas va content-addressable: 2-qatlam blob'i digest bilan aniqlanadi va o'zgarmaydi. O'chirish 3-qatlamda `.wh.` prefiksli bo'sh fayl sifatida yoziladi. Darsdagi tajribada 3-qatlam 144 bayt gzip bo'ldi, 2-qatlam esa 356045 bayt bo'lib qoldi."
  - q: "Manifest'dagi qatlam `digest` qiymati va image config'dagi `diff_ids` elementi bir qatlam uchun nega farq qilishi mumkin?"
    options:
      - "Ular bir xil bo'lishi shart: farq chiqsa, qatlam yuklashda buzilgan bo'ladi"
      - "`diff_id` qatlam nomining hashi, `digest` esa uning ichidagi fayllar hashi"
      - "`digest` qatlam hashiga image config'dagi metadata'ni ham qo'shib hisoblaydi"
      - "`diff_id` siqilmagan tar hashi, `digest` esa yuklanadigan siqilgan blob hashi"
    answer: 3
    explain: "image spec: DiffID siqilmagan tar arxiv hashi; layer digest manifest'da blob (siqilgan bo'lishi mumkin) hashi. Darsda `gunzip` bilan ochilgan 2-qatlam hashi `diff_ids[1]` ga teng chiqdi, blob nomi (digest) esa boshqa."
  - q: "OCI runtime bundle'ining minimal tarkibi qanday?"
    options:
      - "`config.json` va `root.path` dagi rootfs"
      - "Rootfs'ning siqilgan bitta tar arxivi fayli"
      - "`manifest.json`, `index.json` va `blobs`"
      - "`Dockerfile` va bazaviy image manzili"
    answer: 0
    explain: "runtime-spec bundle.md: bundle `config.json` (majburiy, bundle ildizida) va `root.path` ko'rsatadigan rootfs'dan iborat. Manifest va index image layout'ga tegishli, ya'ni runc ularni ko'rmaydi: image avval bundle'ga ochilishi kerak."
  - q: "`runc spec` yaratgan `config.json` ni o'zgartirmay ishga tushirdingiz. Konteyner ichida `Seccomp: 0` chiqdi va `unshare` bilan bog'liq cheklov yo'q. Bundan nima xulosa?"
    options:
      - "Host kernel'i seccomp'siz yig'ilgan, shuning uchun runc filtrni qo'ya olmagan"
      - "Runc seccomp'ni ichkarida doim yoqadi, `Seccomp: 0` esa host qiymatini ko'rsatadi"
      - "Default shablonda seccomp yo'q: profilni runc'ni chaqiruvchi yuqori runtime beradi"
      - "Seccomp profilini image ichidagi manifest beradi, `runc spec` uni o'qimaydi"
    answer: 2
    explain: "Darsdagi o'lchov: `runc spec` natijasida `linux.seccomp` yo'q va konteynerda `/proc/self/status` `Seccomp: 0` dedi. Himoya qatlamlari (seccomp profili, user namespace, resurs limiti) config.json'ga chaqiruvchi tomonidan yoziladi: yuqori darajali runtime'larning vazifasi aynan shu."
  - q: "Image'ning eng pastki (birinchi) qatlamidagi bitta faylni o'zgartirib, qayta yig'dingiz. Qatlam identifikatorlaridan qaysilari o'zgaradi?"
    options:
      - "Faqat o'zgargan birinchi qatlamning DiffID'i, ChainID'lar esa saqlanadi"
      - "Hamma qatlamning DiffID'i ham, ChainID'i ham boshidan boshqacha bo'ladi"
      - "Faqat eng yuqori qatlamning ChainID'i, chunki u butun image'ni ifodalaydi"
      - "1-qatlamning DiffID'i va undan boshlab yuqoridagi hamma qatlamlarning ChainID'i"
    answer: 3
    explain: "ChainID(Ln) = H(ChainID(Ln-1) + ' ' + DiffID(Ln)) rekursiv bog'langan, shuning uchun pastki qatlam o'zgarsa yuqoridagilarning ChainID'i ham o'zgaradi. DiffID esa faqat shu qatlamning tar'iga bog'liq. Shu sabab Dockerfile'da kam o'zgaradigan buyruqlarni tepaga qo'yish keshni saqlaydi."
  - q: "`runc state` konteyner holati `created` ni ko'rsatdi. Bu nimani anglatadi?"
    options:
      - "Foydalanuvchi dasturi ishga tushgan va hozir bajarilmoqda, hali tugamagan"
      - "Muhit tayyor, lekin dastur hali ishga tushmagan: `start` kutilyapti"
      - "Dastur ishlab tugagan, konteyner resurslari `delete` qilinishini kutyapti"
      - "Bundle diskda ochilgan, lekin namespace va cgroup hali yaratilmagan"
    answer: 1
    explain: "runtime-spec holatlari: creating, created, running, stopped. Darsda `runc create` dan keyin holat `created`, `runc start` dan keyin `running`, `runc kill` dan keyin `stopped` bo'ldi; `created` holatida jarayon bor (`pid` majburiy), lekin dastur ishga tushmagan."
  - q: "Ikki xil image bir xil `debian` bazaviy qatlamidan boshlanadi. Registry va host diskida bu qatlam nechta nusxada saqlanadi?"
    options:
      - "Har image o'zining alohida nusxasini saqlaydi, chunki ularning manifest'lari boshqa"
      - "Ikki nusxada: registry'da siqilgan, hostda esa har image uchun yana bittadan"
      - "Bitta: blob nomi uning digest'i, shuning uchun ikkala manifest unga ishora qiladi"
      - "Registry'da ikki marta, hostda esa bir marta: overlayfs ularni birlashtiradi"
    answer: 2
    explain: "image layout'da blob'lar `blobs/<alg>/<digest>` ostida tarkib hashi bilan nomlanadi; bir xil tarkib bitta nomga ega. Shuning uchun manifest'lar bir xil qatlamga ishora qilsa, u bir marta saqlanadi va bir marta yuklanadi. Ochilgan rootfs darajasida esa overlayfs (97-dars) umumiylikni ta'minlaydi."
task:
  title: "Image qatlamini rootfs'ga qo'llash"
  prompt: |
    `applyLayer(fs, layer)` funksiyasini yozing. `fs` - hozirgi rootfs: `{ yo'l: mazmun }` (yo'llar `/` siz boshlanadi: `etc/motd`). `layer` - qatlam yozuvlari ro'yxati: `{ path, data? }`.

    Qoidalar (OCI image spec bo'yicha):
    - Oddiy yozuv faylni qo'shadi yoki ustidan yozadi (`data` yo'q bo'lsa `""`).
    - `dir/.wh.nom` whiteout: quyi qatlamdagi `dir/nom` va (u katalog bo'lsa) uning ostidagi hamma narsa o'chadi. Whiteout belgisining o'zi natijaga kirmaydi.
    - `dir/.wh..wh..opq` (opaque): `dir/` ostidagi quyi qatlamning hamma narsasi o'chadi.
    - Whiteout faqat quyi qatlamlarga ta'sir qiladi: shu qatlamning o'z fayllari saqlanadi.
    - Kirish `fs` o'zgartirilmasligi kerak (yangi obyekt qaytaring).
  lang: ts
  starter: |
    type FS = Record<string, string>;
    type Entry = { path: string; data?: string };

    function applyLayer(fs: FS, layer: Entry[]): FS {
      // TODO: avval whiteout / opaque'larni quyi qatlamga qo'llang, keyin oddiy yozuvlarni qo'shing
      return { ...fs };
    }

    const base: FS = { "etc/motd": "base", "data/big.txt": "xxxx", "data/more/x": "1", "bin/sh": "ELF" };
    const layer3: Entry[] = [{ path: "data/.wh.big.txt" }, { path: "etc/motd", data: "yangi" }];
    console.log(applyLayer(base, layer3));
  solution: |
    type FS = Record<string, string>;
    type Entry = { path: string; data?: string };

    function applyLayer(fs: FS, layer: Entry[]): FS {
      const out: FS = { ...fs };
      const split = (p: string) => {
        const i = p.lastIndexOf("/");
        return { dir: i < 0 ? "" : p.slice(0, i), base: p.slice(i + 1) };
      };
      for (const e of layer) {
        const { dir, base } = split(e.path);
        const pre = dir ? dir + "/" : "";
        if (base === ".wh..wh..opq") {
          for (const k of Object.keys(out)) if (k.startsWith(pre)) delete out[k];
        } else if (base.startsWith(".wh.")) {
          const target = pre + base.slice(4);
          for (const k of Object.keys(out)) if (k === target || k.startsWith(target + "/")) delete out[k];
        }
      }
      for (const e of layer) {
        if (!split(e.path).base.startsWith(".wh.")) out[e.path] = e.data ?? "";
      }
      return out;
    }

    const base: FS = { "etc/motd": "base", "data/big.txt": "xxxx", "data/more/x": "1", "bin/sh": "ELF" };
    const layer3: Entry[] = [{ path: "data/.wh.big.txt" }, { path: "etc/motd", data: "yangi" }];
    console.log(applyLayer(base, layer3));
  solutionNotes: |
    - Qo'llash ikki o'tishda ishlaydi: avval hamma whiteout va opaque belgilar quyi qatlamdan o'chiradi, keyin oddiy yozuvlar qo'shiladi. Shu tartib "whiteout faqat quyi qatlamlarga ta'sir qiladi" qoidasini bepul beradi: shu qatlamdagi fayl o'chmaydi.
    - Whiteout belgisi `.wh.` prefiksi bilan boshlanadi, shuning uchun uni natijaga yozmaymiz; spec'ga ko'ra "belgining o'zi ham yashirin bo'lishi shart".
    - Katalog whiteout'i uchun `target + "/"` prefiksi bilan bolalarni ham o'chiramiz; faqat `startsWith(target)` bo'lsa `data/big` va `data/big2` aralashib ketardi.
    - Opaque faqat bevosita katalog ostini (hamma avlodni) tozalaydi: `startsWith(dir + "/")`.
    - Real tar'da yozuvlar tartibi muhim bo'lishi mumkin (spec whiteout'larni sibling katalogdan oldin yozishni tavsiya qiladi), bu modelda esa ikki o'tish buni soddalashtiradi.
  checklist:
    - "Oddiy yozuv qo'shadi va ustidan yozadi"
    - "`.wh.nom` quyi qatlamdagi faylni va katalog bolalarini o'chiradi"
    - "Whiteout belgisi natijaga kirmaydi"
    - "`.wh..wh..opq` katalogni tozalaydi"
    - "Shu qatlamning o'z fayllari whiteout'dan zarar ko'rmaydi"
    - "Kirish obyekti o'zgarmaydi"
---

## Muammo

`docker run nginx` yozasiz va u ishlaydi. Keyin ish joyingizda Docker o'rniga Podman, Kubernetes'da containerd, CI'da buildah ishlatilishi chiqadi, va ular bir-biri yaratgan image'larni muammosiz o'qiydi. Bu tasodif emas: ularning orasida yozilgan, versiyalangan standart bor. Shu standartni bilmasangiz, "image nima", "nega qatlam o'chirish joyni bo'shatmaydi", "`runc` nima va u Docker'dan nimasi bilan farq qiladi" savollariga javob topish qiyin.

Bu darsda ikkita OCI standarti bilan ishlaymiz. Birinchisi image formati: qatlamlar, manifest va config qanday saqlanadi va qanday tekshiriladi. Ikkinchisi runtime: tayyor rootfs va `config.json` bo'lsa, kim va qanday qilib uni konteynerga aylantiradi. Hammasi shu mashinada real bajariladi: image'ni qo'lda yig'amiz, uni rootfs'ga ochamiz va `runc` bilan ishga tushiramiz.

## Asosiy g'oya

**OCI** (Open Container Initiative) uchta spetsifikatsiya e'lon qiladi: image (image-spec), runtime (runtime-spec) va distribution (registry bilan almashish). Bu dars birinchi ikkitasi haqida.

Ular ishni ikkiga bo'ladi:

| | Image (image-spec) | Runtime (runtime-spec) |
|---|---|---|
| Savol | "Fayllar va metadata qanday saqlanadi?" | "Tayyor fayllarni qanday ishga tushiramiz?" |
| Birlik | qatlam (tar), manifest, config | bundle: `config.json` va `rootfs/` |
| Kim ishlatadi | registry, image builder, puller | `runc` va boshqa OCI runtime'lar |
| Natija | o'zgarmas, imzolash mumkin bo'lgan artefakt | ishlayotgan jarayon (namespace va cgroup'da) |

Ular orasidagi ko'prik: image bundle'ga **ochiladi** (unpack). Yuqori daraja (Docker, containerd, Podman) image'ni yuklaydi, qatlamlarni rootfs'ga qo'llaydi, image config'dan va foydalanuvchi buyrug'idan `config.json` yasaydi va runtime'ga uzatadi. **runc** esa faqat oxirgi qadamni bajaradigan referens runtime: bundle oladi, namespace va cgroup yaratadi, `pivot_root` qiladi va dasturni ishga tushiradi (97-darsdagi qo'lda skript aynan shuning soddalashtirilgani).

## Chuqurroq: image formati va runtime hayot sikli

### Image: manifest, config va qatlamlar

Image layout (diskdagi katalog tuzilmasi) uchta narsadan iborat: `blobs/<algoritm>/<hash>` katalogi (hamma narsa tarkib hashi bilan nomlanadi, ya'ni content-addressable), `index.json` (kirish nuqtasi, manifest'larga ishora) va `oci-layout` fayli (`imageLayoutVersion`). Blob nomi uning tarkibi digest'iga mos bo'lishi shart, shuning uchun uni tekshirish shunchaki `sha256sum`.

Image manifest (`application/vnd.oci.image.manifest.v1+json`) `schemaVersion: 2`, config blob'iga descriptor (mediaType, digest, size) va qatlamlar ro'yxatini beradi. Image config (`application/vnd.oci.image.config.v1+json`) esa ishga tushirish parametrlarini (`Cmd`, `Env`) va `rootfs.diff_ids` ni saqlaydi.

Qatlamning ikkita hashi bor va ularni aralashtirmaslik muhim. **DiffID** siqilmagan tar arxivining hashi, config'dagi `diff_ids` da turadi. **Layer digest** esa manifest'da, uzatiladigan blob'ning hashi: agar qatlam gzip bilan siqilgan bo'lsa (`application/vnd.oci.image.layer.v1.tar+gzip`), digest siqilgan baytlar hashi. Shuning uchun ikkalasi odatda farq qiladi. **ChainID** esa qatlamlar to'plamini aniqlaydi: `ChainID(L0) = DiffID(L0)`, `ChainID(L0..Ln) = Digest(ChainID(L0..Ln-1) + " " + DiffID(Ln))`. Pastki qatlam o'zgarsa, yuqoridagilarning ChainID'i ham o'zgaradi: bu build keshi va qatlam bo'lishishi (shared layer) asosi.

### Qatlam: changeset va whiteout

Qatlam to'liq fayl tizimi emas, o'zgarishlar to'plami (changeset): qo'shilgan, o'zgargan va o'chirilgan fayllar. O'chirish **whiteout** bilan yoziladi: o'chiriladigan fayl nomi oldiga `.wh.` qo'shilgan bo'sh fayl (`etc/.wh.my-app-config` `etc/my-app-config` ni o'chiradi). Spec qoidalari: whiteout faqat quyi (parent) qatlamlardagi resurslarga ta'sir qiladi; o'sha qatlamdagi fayllar faqat keyingi qatlamlarning whiteout'i bilan yashirinadi; belgining o'zi natijada ko'rinmaydi. Butun katalog bolalarini birdaniga yashirish uchun opaque whiteout, ya'ni `.wh..wh..opq` nomli yozuv ishlatiladi. Spec "explicit whiteout" generatsiya qilishni tavsiya qiladi, lekin ikkala shaklni ham qabul qilish shart. Bu overlayfs whiteout'ining (97-dars, 0/0 character device) tar formatidagi ekvivalenti. Image qatlamlarini overlay'ning lowerdir'lariga ochadigan yuklovchilar `.wh.` belgilarni kernel whiteout'lariga aylantiradi deb kutiladi; biz buni tekshirmadik, qatlamlarni quyida oddiy katalogga qo'lda qo'llaymiz.

### Runtime: bundle va hayot sikli

OCI bundle ikki qismdan iborat: bundle ildizidagi `config.json` (majburiy nom) va `root.path` ko'rsatadigan rootfs katalogi. `config.json` bo'limlari: `ociVersion`, `process` (args, env, cwd, capabilities, rlimits, `noNewPrivileges`), `root`, `hostname`, `mounts` va Linux uchun `linux` (namespaces, cgroupsPath, resources, seccomp, maskedPaths, readonlyPaths).

Runtime konteynerni jarayon sifatida emas, hayot sikli bilan boshqaradi. Holatlari: `creating` (yaratilmoqda), `created` (`create` tugadi, lekin foydalanuvchi dasturi hali bajarilmagan), `running` (dastur ishga tushgan va tugamagan) va `stopped` (jarayon chiqqan). Operatsiyalar: `state`, `create`, `start`, `kill`, `delete`. `start` faqat `created` holatdagi konteynerga ta'sir qiladi, `delete` esa `created` yoki `stopped` konteynerni o'chiradi. `create` va `start` ni ajratish hook'lar va tarmoq sozlash uchun oraliq nuqta beradi: namespace'lar yaratilgan, lekin dastur hali boshlanmagan payt.

## Misol: image'ni yig'ish, ochish va runc bilan ishga tushirish

Hamma tajribalar shu mashinada (Ubuntu 24.04, kernel 6.18, runc 1.5.3, runtime-spec 1.3.0) bajarildi, fayllar `/tmp/l98` ostida, cgroup `l98`. Rootfs uchun 97-darsdagi usul: bir necha buyruq va ularning kutubxonalari (`ldd` bilan) `/tmp/l98/bundle/rootfs` ga ko'chirilgan.

### runc spec: default config.json

`runc spec` yangi bundle uchun shablon `config.json` yozadi. Uning muhim maydonlarini `jq` bilan o'qiymiz:

```bash
mkdir -p /tmp/l98/spec-demo && cd /tmp/l98/spec-demo && rm -f config.json && runc spec
jq -c '{ociVersion, args:.process.args, root, hostname, ns:[.linux.namespaces[].type], caps:.process.capabilities.effective, nnp:.process.noNewPrivileges, seccomp:(.linux.seccomp // null), resources:(.linux.resources // null)}' config.json
```

```text
{"ociVersion":"1.3.0","args":["sh"],"root":{"path":"rootfs","readonly":true},"hostname":"runc","ns":["pid","network","ipc","uts","mount"],"caps":["CAP_AUDIT_WRITE","CAP_KILL","CAP_NET_BIND_SERVICE"],"nnp":true,"seccomp":null,"resources":{"devices":[{"allow":false,"access":"rwm"}]}}
```

Default juda minimal: ildiz read-only, beshta namespace (user va cgroup namespace yo'q), uchta capability, `noNewPrivileges`, seccomp yo'q va resurs chegarasi yo'q (faqat qurilmalarga kirishni to'sadigan qoida bor). Keyingi tajriba shu defaultning konteyner ichida real ko'rinishini beradi. `config.json` ga cgroup chegaralarini qo'shib ishga tushiramiz (`jq` bilan `cgroupsPath` va `resources`):

```bash
cd /tmp/l98/bundle && rm -f config.json && runc spec
jq '.process.terminal=false | .linux.cgroupsPath="/l98" | .linux.resources={pids:{limit:6},memory:{limit:33554432}}
  | .process.args=["/bin/sh","-c","while read k v; do case $k in CapEff:|CapBnd:|NoNewPrivs:|Seccomp:) echo $k $v;; esac; done < /proc/self/status; while read l; do case $l in *memory*|*pids*) echo cgroup $l;; esac; done < /proc/self/cgroup; (for i in 1 2 3 4 5 6 7 8 9 10; do sleep 1 & done)"]' config.json > c.json && mv c.json config.json
runc run l98b
echo "--- host"; while read k v; do case $k in CapEff:|CapBnd:|NoNewPrivs:|Seccomp:) echo $k $v;; esac; done < /proc/self/status
```

```text
CapEff: 0000000020000420
CapBnd: 0000000020000420
NoNewPrivs: 1
Seccomp: 0
cgroup 8:pids:/l98
cgroup 4:memory:/l98
/bin/sh: 0: Cannot fork
--- host
CapEff: 000001fffeffffff
CapBnd: 000001fffeffffff
NoNewPrivs: 0
Seccomp: 0
```

`0x20000420` uchta bitdan iborat (bit 5 `CAP_KILL`, bit 10 `CAP_NET_BIND_SERVICE`, bit 29 `CAP_AUDIT_WRITE`): config'dagi capability'lar bilan bir xil. Host'dagi `000001fffeffffff` esa deyarli to'liq to'plam. Konteyner `pids` va `memory` cgroup'ida `/l98` yo'lida, `pids.limit=6` esa o'nta `sleep` fork'ida `Cannot fork` berdi. `Seccomp: 0` esa defaultda seccomp filtri yo'qligini isbotlaydi: runc o'zi himoya qo'shmaydi, buni chaqiruvchi beradi.

### Image'ni qo'lda yig'ish

Uch qatlamli image yasaymiz: 1-qatlam bazaviy rootfs (97-dars kabi) va `etc/motd`; 2-qatlam ilova skripti, yangi `motd` va 1 MiB `data/big.txt`; 3-qatlam `data/big.txt` ni whiteout bilan o'chiradi. Har qatlam `tar` (tartiblangan, vaqt va egasi qotirilgan, shuning uchun hash takrorlanadi), siqilgan blob va `jq` bilan yozilgan config, manifest va `index.json`.

```bash
W=/tmp/l98/img; rm -rf $W; mkdir -p $W/blobs/sha256 $W/l1 $W/l2 $W/l3; cd $W
cp -a /tmp/l98/bundle/rootfs/. l1/; echo "base motd" > l1/etc/motd
mkdir -p l2/data l2/app l2/etc; seq 1 200000 | head -c 1048576 > l2/data/big.txt
printf '#!/bin/sh\necho salom: $(cat /etc/motd)\n' > l2/app/run.sh; chmod +x l2/app/run.sh; echo "app motd" > l2/etc/motd
mkdir -p l3/data; touch l3/data/.wh.big.txt
layers='[]'; diffs='[]'
for n in 1 2 3; do
  tar -C l$n --sort=name --mtime=@0 --owner=0 --group=0 --numeric-owner -cf layer$n.tar .
  diffid=$(sha256sum < layer$n.tar | cut -d' ' -f1)
  gzip -n -c layer$n.tar > layer$n.tar.gz
  dg=$(sha256sum < layer$n.tar.gz | cut -d' ' -f1); sz=$(stat -c %s layer$n.tar.gz)
  mv layer$n.tar.gz blobs/sha256/$dg
  layers=$(echo "$layers" | jq -c --arg d "sha256:$dg" --argjson s $sz '. + [{mediaType:"application/vnd.oci.image.layer.v1.tar+gzip",digest:$d,size:$s}]')
  diffs=$(echo "$diffs" | jq -c --arg d "sha256:$diffid" '. + [$d]')
  echo "qatlam $n: tar=$(stat -c %s layer$n.tar) gz=$sz digest=${dg:0:12} diff_id=${diffid:0:12}"
done
jq -cn --argjson d "$diffs" '{architecture:"amd64",os:"linux",config:{Cmd:["/bin/sh","/app/run.sh"]},rootfs:{type:"layers",diff_ids:$d}}' > config.json
cg=$(sha256sum < config.json | cut -d' ' -f1); mv config.json blobs/sha256/$cg
jq -cn --arg c "sha256:$cg" --argjson cs $(stat -c %s blobs/sha256/$cg) --argjson l "$layers" '{schemaVersion:2,mediaType:"application/vnd.oci.image.manifest.v1+json",config:{mediaType:"application/vnd.oci.image.config.v1+json",digest:$c,size:$cs},layers:$l}' > manifest.json
mg=$(sha256sum < manifest.json | cut -d' ' -f1); mv manifest.json blobs/sha256/$mg
echo '{"imageLayoutVersion":"1.0.0"}' > oci-layout
jq -cn --arg m "sha256:$mg" --argjson ms $(stat -c %s blobs/sha256/$mg) '{schemaVersion:2,manifests:[{mediaType:"application/vnd.oci.image.manifest.v1+json",digest:$m,size:$ms}]}' > index.json
ls $W | tr '\n' ' '; echo; ls blobs/sha256 | wc -l
```

```text
qatlam 1: tar=7444480 gz=3182748 digest=59b1bf4d2425 diff_id=3c0a9c455164
qatlam 2: tar=1054720 gz=356045 digest=c7cfb1e8fbc9 diff_id=31a7f66e8627
qatlam 3: tar=10240 gz=144 digest=2ccbbbde3f0a diff_id=0c15ddb12980
blobs index.json l1 l2 l3 layer1.tar layer2.tar layer3.tar oci-layout
5
```

Beshta blob: uchta qatlam, config va manifest. 3-qatlam gzip'da atigi 144 bayt, 2-qatlam esa 356045. Har qatlamda `digest` (siqilgan blob hashi) va `diff_id` (siqilmagan tar hashi) boshqa-boshqa, aynan nazariyadagidek. Endi hosil bo'lgan image'ni spec talablariga tekshiramiz:

```bash
cd /tmp/l98/img
M=$(jq -r '.manifests[0].digest' index.json | cut -d: -f2)
C=$(jq -r '.config.digest' blobs/sha256/$M | cut -d: -f2)
echo "manifest: $(jq -r '.mediaType' blobs/sha256/$M)"
echo "layers digest: $(jq -r '[.layers[].digest[7:19]] | join(" ")' blobs/sha256/$M)"
echo "diff_ids:      $(jq -r '[.rootfs.diff_ids[][7:19]] | join(" ")' blobs/sha256/$C)"
for f in blobs/sha256/*; do [ "$(sha256sum < $f | cut -d' ' -f1)" = "$(basename $f)" ] && echo ok || echo buzilgan; done | sort | uniq -c
d=$(jq -r '.layers[1].digest' blobs/sha256/$M | cut -d: -f2)
echo "gunzip(qatlam 2) sha256 = diff_ids[1]: $([ "sha256:$(gunzip -c blobs/sha256/$d | sha256sum | cut -d' ' -f1)" = "$(jq -r '.rootfs.diff_ids[1]' blobs/sha256/$C)" ] && echo ha || echo yo\'q)"
echo "blob'lar jami (bayt): $(cat blobs/sha256/* | wc -c)"
```

```text
manifest: application/vnd.oci.image.manifest.v1+json
layers digest: 59b1bf4d2425 c7cfb1e8fbc9 2ccbbbde3f0a
diff_ids:      3c0a9c455164 31a7f66e8627 0c15ddb12980
      5 ok
gunzip(qatlam 2) sha256 = diff_ids[1]: ha
blob'lar jami (bayt): 3539997
```

Beshta blob nomi o'z tarkibining sha256'iga teng (content-addressable), `gunzip` qilingan 2-qatlam hashi `diff_ids[1]` ga mos. Qatlam o'chirilgani bilan blob'lar jami hajmi 3.5 MB: 2-qatlamdagi 1 MiB fayl hamon yuklanadigan baytlar ichida.

### Ochish va runc bilan ishga tushirish

Endi image'ni bundle'ga ochamiz: qatlamlarni tartib bilan qo'llaymiz (har birida avval `.wh.` belgilarni bajaramiz, keyin tar'ni yechamiz), `runc spec` dan `config.json` olamiz, image config'dagi `Cmd` ni `process.args` ga qo'yamiz va `runc run` qilamiz.

```bash
cd /tmp/l98/img
M=$(jq -r '.manifests[0].digest' index.json | cut -d: -f2)
C=$(jq -r '.config.digest' blobs/sha256/$M | cut -d: -f2)
apply() { tar -tf "$1" | while read e; do b=${e##*/}; case $b in .wh.*) rm -rf "$2/${e%/*}/${b#.wh.}";; esac; done; tar -xf "$1" -C "$2" --exclude='.wh.*'; }
B=/tmp/l98/ctr; rm -rf $B; mkdir -p $B/rootfs; n=0
for d in $(jq -r '.layers[].digest' blobs/sha256/$M | cut -d: -f2); do
  n=$((n+1)); gunzip -c blobs/sha256/$d > /tmp/l98/cur.tar; apply /tmp/l98/cur.tar $B/rootfs
  echo "qatlam $n qo'llandi: rootfs $(du -sk $B/rootfs | cut -f1) KiB, data/ = [$(ls $B/rootfs/data 2>/dev/null)]"
done
cd $B && runc spec
jq --argjson cmd "$(jq -c .config.Cmd /tmp/l98/img/blobs/sha256/$C)" '.process.terminal=false | .process.args=$cmd | .hostname="l98"' config.json > c.json && mv c.json config.json
runc run l98c
```

```text
qatlam 1 qo'llandi: rootfs 7312 KiB, data/ = []
qatlam 2 qo'llandi: rootfs 8348 KiB, data/ = [big.txt]
qatlam 3 qo'llandi: rootfs 7324 KiB, data/ = []
salom: app motd
```

2-qatlamdan keyin `data/big.txt` paydo bo'ldi (rootfs 8348 KiB), 3-qatlamdagi whiteout uni o'chirdi (7324 KiB). Konteyner image config'dagi `Cmd` ni bajardi va 2-qatlam `motd` ini ko'rdi: ustki qatlam pastkisini yopdi. Runc hayot siklini ham ko'rish mumkin. Xuddi shu bundle'da `sleep 30` buyrug'i bilan `create`, `start`, `kill` va `delete` ketma-ketligida:

```bash
cd /tmp/l98/ctr
jq '.process.args=["/bin/sleep","30"]' config.json > c.json && mv c.json config.json
runc create l98d </dev/null; runc state l98d | jq -c '{id,status,bundle}'
runc start l98d; sleep 1; runc state l98d | jq -r '.status'
PID=$(runc state l98d | jq -r .pid); [ "$(readlink /proc/$PID/ns/pid)" != "$(readlink /proc/self/ns/pid)" ] && echo "konteyner boshqa PID namespace'da"
runc kill l98d KILL; sleep 1; runc state l98d | jq -r '.status'; runc delete l98d; runc list -q | wc -l
```

```text
{"id":"l98d","status":"created","bundle":"/tmp/l98/ctr"}
running
konteyner boshqa PID namespace'da
stopped
0
```

Holatlar `created`, `running`, `stopped` runtime-spec'dagi bilan bir xil; konteyner jarayoni host'dan boshqa PID namespace'da (inode raqamlari har ishga tushirishda farq qiladi, shuning uchun faqat tenglik tekshirildi). Hamma narsa tugagach `delete` konteynerni ro'yxatdan olib tashladi.

### Laboratoriyada: config auditi

Shu defaultlarni kodda ifodalaymiz va kichik auditor yozamiz: u `config.json` ning xavfsizlik jihatidan zaif joylarini sanaydi. Birinchi qator `runc spec` ning haqiqiy qiymatlari, qolgan ikkitasi taqqoslash uchun. Auditor berayotgan ro'yxat yuqoridagi o'lchovga mos: default'da `user ns`, `cgroup limit` va `seccomp` yo'q.

```os run
type Spec = { ns: string[]; caps: string[]; noNewPrivs: boolean; readonlyRoot: boolean; pidsLimit?: number; memLimit?: number; seccomp: boolean };
// 1-qator: `runc spec` bergan haqiqiy default (shu mashinada o'lchangan)
const runcDefault: Spec = { ns: ["pid", "network", "ipc", "uts", "mount"], caps: ["CAP_AUDIT_WRITE", "CAP_KILL", "CAP_NET_BIND_SERVICE"], noNewPrivs: true, readonlyRoot: true, seccomp: false };
const mustahkam: Spec = { ...runcDefault, ns: [...runcDefault.ns, "user", "cgroup"], pidsLimit: 256, memLimit: 512 * 2 ** 20, seccomp: true };
const xavfli: Spec = { ns: ["mount"], caps: ["CAP_SYS_ADMIN", "CAP_NET_ADMIN", "CAP_KILL"], noNewPrivs: false, readonlyRoot: false, seccomp: false };

function audit(s: Spec): string[] {
  const w: string[] = [];
  if (!s.ns.includes("user")) w.push("user ns yo'q");
  if (!s.ns.includes("pid")) w.push("pid ns yo'q");
  if (s.pidsLimit === undefined && s.memLimit === undefined) w.push("cgroup limit yo'q");
  if (!s.seccomp) w.push("seccomp yo'q");
  if (!s.noNewPrivs) w.push("noNewPrivileges o'chiq");
  if (!s.readonlyRoot) w.push("root yoziladigan");
  if (s.caps.includes("CAP_SYS_ADMIN")) w.push("CAP_SYS_ADMIN");
  return w;
}
const rows = [["runc spec default", runcDefault], ["mustahkamlangan", mustahkam], ["xavfli", xavfli]].map(([nom, s]) => {
  const w = audit(s as Spec);
  return { spec: nom as string, soni: w.length, ogohlantirishlar: w.join(", ") || "-" };
});
os.table(rows);
```

```text
 spec              | soni | ogohlantirishlar
-------------------+------+---------------------------------------------------------------------------------------------------------------------
 runc spec default | 3    | user ns yo'q, cgroup limit yo'q, seccomp yo'q
 mustahkamlangan   | 0    | -
 xavfli            | 7    | user ns yo'q, pid ns yo'q, cgroup limit yo'q, seccomp yo'q, noNewPrivileges o'chiq, root yoziladigan, CAP_SYS_ADMIN
```

Default uchta kamchilik bilan chiqdi, mustahkamlangan konfiguratsiyada esa nol, chunki unda user namespace, resurs chegarasi va seccomp bor. Bu auditor soddalashtirilgan: haqiqiy runtime'lar yuzlab maydonni ko'radi (masalan `maskedPaths`, `readonlyPaths`, `devices` qoidalari).

Ikkinchi model qatlam identifikatorlari xossasini ko'rsatadi. Real tizimda DiffID va ChainID SHA-256, bu yerda esa laboratoriyada kutubxona yo'qligi uchun FNV-1a (soddalashtirilgan hash): maqsad algoritmni emas, xossani ko'rsatish. Pastki qatlam o'zgarsa, DiffID faqat o'sha qatlamda o'zgaradi, ChainID esa yuqoridagi hammasida.

```os run
// Soddalashtirilgan "hash" (FNV-1a): real tizimda SHA-256. Maqsad xossani ko'rsatish.
function h(s: string): string {
  let x = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 0x01000193) >>> 0; }
  return x.toString(16).padStart(8, "0");
}
// ChainID(L0) = DiffID(L0); ChainID(L0..Ln) = H(ChainID(L0..Ln-1) + " " + DiffID(Ln))
function chains(diffIds: string[]): string[] {
  const out: string[] = [];
  diffIds.forEach((d, i) => out.push(i === 0 ? d : h(out[i - 1] + " " + d)));
  return out;
}
const mazmun = ["base", "app", "cleanup"];
const diff = (m: string[]) => m.map(x => h("layer:" + x));
const a = diff(mazmun), b = diff(["base-v2", "app", "cleanup"]);
const ca = chains(a), cb = chains(b);
os.table(mazmun.map((nom, i) => ({
  qatlam: nom, diffId: a[i], "diffId (base-v2)": b[i], chainId: ca[i], "chainId (base-v2)": cb[i],
  "chain farq": ca[i] !== cb[i] ? "ha" : "yo'q",
})));
```

```text
 qatlam  | diffId   | diffId (base-v2) | chainId  | chainId (base-v2) | chain farq
---------+----------+------------------+----------+-------------------+------------
 base    | 21c70811 | fedebe7c         | 21c70811 | fedebe7c          | ha
 app     | 5b8ff837 | 5b8ff837         | 18d5fa55 | ec2bf3e1          | ha
 cleanup | e6bdd328 | e6bdd328         | d88d49fe | 5092faee          | ha
```

Jadvalda `diffId` faqat birinchi qatorda o'zgardi (`app` va `cleanup` ning DiffID'lari o'sha), `chainId` esa uchala qatorda o'zgardi. Qatlam keshlari va bo'lishish shu xossaga tayanadi: pastki qatlam o'zgarsa, uning ustidagi qatlamlar eskisining natijasini qayta ishlata olmaydi, lekin ularning o'z DiffID'lari (tar mazmuni) o'zgarmaydi.

### Mashq: qatlamni rootfs'ga qo'llash

Yuqoridagi `apply` shell funksiyasining mantiqini TypeScript'da yozing: whiteout va opaque belgilar quyi qatlamdan o'chiradi, oddiy yozuvlar qo'shiladi.

```os run
type FS = Record<string, string>;
type Entry = { path: string; data?: string };

function applyLayer(fs: FS, layer: Entry[]): FS {
  // TODO: avval whiteout / opaque'larni quyi qatlamga qo'llang, keyin oddiy yozuvlarni qo'shing
  return { ...fs };
}

const base: FS = { "etc/motd": "base", "data/big.txt": "xxxx", "data/more/x": "1", "bin/sh": "ELF" };
const layer3: Entry[] = [{ path: "data/.wh.big.txt" }, { path: "etc/motd", data: "yangi" }];
console.log(applyLayer(base, layer3));
```

```os test
check("yangi fayl qo'shiladi, mavjudi ustidan yoziladi, kirish o'zgarmaydi", () => { const before = JSON.stringify(base); const r = applyLayer(base, layer3); return r["etc/motd"] === "yangi" && r["bin/sh"] === "ELF" && JSON.stringify(base) === before; });
check("whiteout quyi qatlamdagi faylni o'chiradi, belgi o'zi qolmaydi", () => { const r = applyLayer(base, layer3); return !("data/big.txt" in r) && !Object.keys(r).some(k => k.includes(".wh.")) && r["data/more/x"] === "1"; });
check("katalog whiteout'i bolalarini ham o'chiradi", () => { const r = applyLayer({ "a/b/c": "1", "a/b/d": "2", "a/e": "3", "a/bb": "4" }, [{ path: "a/.wh.b" }]); return JSON.stringify(Object.keys(r).sort()) === '["a/bb","a/e"]'; });
check("opaque katalog ostini tozalaydi, qo'shnilarga tegmaydi", () => { const r = applyLayer({ "d/1": "x", "d/2": "y", "e/1": "z" }, [{ path: "d/.wh..wh..opq" }, { path: "d/3", data: "n" }]); return JSON.stringify(Object.keys(r).sort()) === '["d/3","e/1"]'; });
check("whiteout shu qatlamning o'z faylini o'chirmaydi", () => { const r = applyLayer({ "a/x": "eski" }, [{ path: "a/x", data: "yangi" }, { path: "a/.wh.x" }]); return r["a/x"] === "yangi"; });
check("ildizdagi whiteout", () => { const r = applyLayer({ f: "1", g: "2" }, [{ path: ".wh.f" }]); return JSON.stringify(Object.keys(r)) === '["g"]'; });
```

## Qachon qo'llamaslik kerak

`runc` ni to'g'ridan-to'g'ri ishlatish kundalik ishda kam hollarda to'g'ri tanlov. U image yuklamaydi, tarmoqni sozlamaydi (veth, IP, DNS), registry bilan gaplashmaydi, volume boshqarmaydi. Bularni containerd, Podman va Docker qiladi, runc esa ularning chuqur qatlami. Faqat debug (runtime xatti-harakatini izolyatsiyada ko'rish) yoki o'quv maqsadida qo'lda ishlating. `runc spec` natijasini ham himoyalangan deb hisoblamang: bu darsda o'lchaganimizdek, default'da user namespace, seccomp va resurs chegarasi yo'q.

Image formati haqida: keraksiz ko'p qatlam yaratmang. Har qatlam o'zgarmas va yuklanadi, shuning uchun "katta fayl qo'shib, keyingi qatlamda o'chirish" bir xil qatlam ichida qo'shib o'chirishdan farq qiladi: birinchisida fayl image'da qoladi (yuqoridagi 3.5 MB). Image'ga maxfiy ma'lumot (token, parol) yozib keyin o'chirish ham xavfli: u quyi qatlamda, tar ichida o'qiladi. Build vaqtidagi sirlar uchun build-time secret mexanizmlari ishlatiladi, qatlamga yozilmaydi.

Keng tarqalgan noto'g'ri tasavvur: "OCI = Docker". OCI alohida hujjatlar to'plami (image-spec va runtime-spec), ularni turli dasturlar amalga oshiradi. Ikkinchisi: "runc konteynerni xavfsiz qiladi". Yo'q: xavfsizlik `config.json` ga yozilgan narsa va uni kim yozganiga bog'liq.

## Production'da

Image'ni tekshirishda hashlar asosiy vosita. Registry'da image'ni digest bilan (`name@sha256:...`) belgilash tag'dan ishonchli: tag o'zgarishi mumkin, digest esa tarkibga mahkam bog'langan. Image hajmini kamaytirish uchun kam o'zgaradigan qatlamlarni (bazaviy rootfs, bog'liqliklar) tepaga, tez-tez o'zgaradigan ilova kodini oxiriga qo'ying: yuqoridagi ChainID xossasiga ko'ra, pastki qatlam o'zgarmasa, uning keshi va yuklangan nusxasi qayta ishlatiladi. Multi-stage build kerak bo'lmagan vositalarni yakuniy image'ga kiritmaydi.

Runtime tomonda: Kubernetes'da kubelet odatda containerd yoki CRI-O orqali runc'ni chaqiradi (bu mashinada Kubernetes yo'q, shuning uchun tekshirilmadi), shuning uchun konteyner holati haqidagi savollar (`runc list`, `runc state`) host'dan yordam beradi, `ctr`/`crictl` bilan birga. Konteyner `created` holatida qotib qolsa, `config.json` ichidagi hook'lar yoki mount xatolari ehtimol sabab. Xavfsizlik jihatidan `config.json` ni tekshiring: user namespace, capability to'plami, seccomp, `noNewPrivileges`, `readonlyPaths`, `maskedPaths`, rootfs read-only. Bu darsdagi auditor g'oyasi shunday ishlaydi: "xavfsizlik default'da emas, config'da".

## Xulosa

- OCI ikki qismli: image-spec (qatlamlar, manifest, config, content-addressable blob'lar, `index.json`) va runtime-spec (bundle: `config.json` va rootfs, hayot sikli). Ko'prik: image bundle'ga ochiladi.
- DiffID siqilmagan tar hashi (config'da), layer digest esa yuklanadigan blob hashi (manifest'da); ChainID qatlamlar to'plamini aniqlaydi va pastki qatlam o'zgarsa hamma yuqorisi o'zgaradi.
- Qatlam o'zgarmas changeset: o'chirish `.wh.nom` whiteout bilan yoziladi, shuning uchun fayl o'chirish image hajmini kamaytirmaydi (bu mashinada 144 bayt va 356045 bayt, jami 3.5 MB).
- `runc` bundle'ni create, start, kill, delete hayot siklida boshqaradi (holatlar created, running, stopped); default `config.json` user namespace, seccomp va resurs chegarasini bermaydi, buni chaqiruvchi yozadi.
- Image digest orqali tekshiriladi va bo'lishiladi, xavfsizlik esa `config.json` tarkibiga bog'liq: uni auditdan o'tkazing.
