---
n: 10
slug: overlayfs
title: "Layer'lar va overlayfs: copy-up va whiteout"
summary: "Konteyner image'ning o'zgarmas layer'larini overlayfs bilan bitta fayl tizimiga birlashtiradi: pastki qatlamlar (lowerdir) faqat o'qiladi, konteynerning yoziladigan qatlami (upperdir) esa yangi va o'zgargan fayllarni oladi. Dars Docker 29'da real konteynerning overlay mount'ini ochadi (`lowerdir`, `upperdir`, `workdir`, containerd snapshot'lari), `docker diff` A/C/D belgilarini upperdir ichidagi fayllar bilan solishtiradi, whiteout (0/0 char device) va opaque katalog (`trusted.overlay.opaque`) xattr'ini ko'rsatadi, 50 MB fayl uchun copy-up narxini o'lchaydi (`chmod` upper'ni 50 MB'ga oshiradi). Laboratoriyada o'chirish image hajmini kamaytirmasligi ko'rsatiladi, mashqda copy-up hajmi hisoblanadi."
duration: 65
sources:
  - id: k-overlayfs
    note: "Overlay fayl tizimi: lowerdir/upperdir/workdir, merged katalog, whiteout va opaque, copy-up, metacopy, ko'p lower qatlam"
  - id: oci-layer
    note: "Layer changeset: whiteout (.wh.) va opaque (.wh..wh..opq) tar belgilari"
  - id: docker-storage-drivers
    note: "Docker storage driver'lari, overlayfs va containerd image store, copy-on-write strategiyasi"
quiz:
  - q: "`docker ps -s` konteyner uchun `size=4.1kB (virtual 59MB)` ko'rsatdi. Konteyner ichida `chmod 600 /data/big.bin` (50 MB fayl image'dan) bajarildi va chiqish `size=50MB (virtual 109MB)` bo'ldi. Fayl mazmuni o'zgarmagan. Nega hajm oshdi?"
    options:
      - "`chmod` faylning eski va yangi ruxsatlarini saqlash uchun ikkinchi lower qatlam yaratadi"
      - "Copy-up: metadata o'zgarganda ham overlayfs butun faylni upper qatlamga ko'chiradi"
      - "Docker `chmod` amalini konteyner log'iga fayl mazmuni bilan birga yozib qo'yadi"
      - "Size ustuni fayl o'qilganda page cache'ga tushgan baytlarni ham qo'shib sanaydi"
    answer: 1
    explain: "Lower qatlam o'qiladigan. Faylga yozish, ochish (write rejimida) yoki metadata o'zgartirish (chmod, chown) uni birinchi marta upper'ga ko'chiradi. Ko'chirish butun fayl bo'yicha: bir bayt o'zgarsa ham 50 MB. Keyingi o'zgarishlar upper'dagi nusxada, qayta ko'chirish yo'q."
  - q: "Dockerfile'da `RUN npm ci` 300 MB `node_modules` yaratdi, keyingi `RUN rm -rf node_modules/.cache` 80 MB fayllarni o'chirdi. Image hajmi nega 80 MB kamaymadi?"
    options:
      - "`rm` build vaqtida vaqtinchalik konteynerda ishlaydi va image'ga ta'sir qilmaydi"
      - "Docker bo'shagan joyni keyingi build'da eski layer'ni qayta yozganda hisobga oladi"
      - "Hajm `docker image prune` o'chirilgan fayllarni layer'dan tozalagandan keyin kamayadi"
      - "Yangi layer whiteout qo'shadi, asl fayllar oldingi layer'da qoladi"
    answer: 3
    explain: "Layer'lar o'zgarmas. Keyingi layer oldingisidan fayl olib tashlay olmaydi, faqat ustiga whiteout qo'yadi: birlashtirilgan ko'rinishda fayl yo'q, lekin pastki layer'dagi baytlar pull qilinadi va saqlanadi. Vaqtinchalik fayllarni yaratgan `RUN` ichida o'chirish yoki multi-stage ishlatish kerak."
  - q: "Konteyner ichida upperdir'da `etc/motd` nomli fayl `ls -l`da `c--------- 0, 0` ko'rinadi. Bu nima?"
    options:
      - "Whiteout: overlayfs pastdagi `/etc/motd`ni yashiradi"
      - "Copy-up yarmida uzilgan fayl: upper'da uning bo'sh qobig'i qolgan"
      - "Konteynerning terminal qurilmasi: `docker exec` shu nomda yaratadi"
      - "Ruxsatlari yopilgan maxfiy fayl: Docker uni konteynerdan yashiradi"
    answer: 0
    explain: "Overlayfs o'chirishni upper qatlamda 0/0 character device sifatida belgilaydi (docs.kernel.org/filesystems/overlayfs). Merged ko'rinishda nom yo'q, lower qatlamdagi fayl esa o'zgarmagan. Tar layer'larida (OCI) xuddi shu belgi `.wh.<nom>` fayli bilan ifodalanadi."
  - q: "Konteyner `/home` katalogini `rm -rf /home && mkdir /home` bilan qayta yaratdi va ichiga fayl yozdi. Pastki layer'dagi `/home` ichidagi eski fayllar endi ko'rinmaydi. Overlayfs buni qanday ta'minlaydi?"
    options:
      - "Upper'da pastki `/home`dagi har bir eski fayl uchun alohida whiteout yozuvi qo'yadi"
      - "Eski fayllarni lower qatlamning diskidagi nusxasidan bevosita o'chirib tashlaydi"
      - "Yangi `/home`ni opaque deb belgilaydi: pastdagi tarkib qo'shilmaydi"
      - "Lower qatlamdagi `/home`ni yashirin nomga o'zgartirib, upper'dagisini o'rniga qo'yadi"
    answer: 2
    explain: "Merged katalog odatda upper va lower tarkibini birlashtiradi. Opaque xattr bu birlashtirishni to'xtatadi: faqat upper tarkibi ko'rinadi. `docker diff` esa bunda `C /home` va yangi fayl uchun `A /home/a` ko'rsatadi."
  - q: "50 MB fayl image'da bor, konteyner `chmod 600` qilib keyin faylni `rm` qildi. `docker ps -s` oxirida qancha upper hajmi ko'rsatadi va nega?"
    options:
      - "50 MB: `chmod`da upper'ga ko'chirilgan nusxa `rm`dan keyin ham diskda saqlanib turadi"
      - "100 MB atrofida: upper'da ko'chirilgan nusxa va xuddi shu kattalikdagi whiteout turadi"
      - "Deyarli nol: `rm` upper'dagi nusxani o'chiradi va faqat hajmsiz whiteout yozuvi qoladi"
      - "109 MB: yoziladigan qatlam bir marta oshgach, konteyner o'chguncha hajmi kamaymaydi"
    answer: 2
    explain: "Upper'ga ko'chirilgan nusxa oddiy fayl: uni o'chirish joyni bo'shatadi. Pastki qatlamdagi asl nomni yashirish uchun whiteout yoziladi (kattaligi 0). Real o'lchovda size 4.1kB, 50MB, keyin 12.3kB bo'ldi, virtual esa 59MB'ga qaytdi."
  - q: "Konteynerda PostgreSQL ma'lumot katalogini volume'siz, konteynerning yoziladigan qatlamida saqlash nega yomon fikr?"
    options:
      - "Overlayfs PostgreSQL talab qiladigan `fsync` va fayl lock'larini umuman qo'llamaydi"
      - "Ma'lumot konteyner bilan birga yo'qoladi, copy-up va overlay qo'shimcha narx qo'shadi"
      - "Yoziladigan qatlam RAM'da saqlanadi, shuning uchun konteyner restart bo'lsa baza tozalanadi"
      - "Bu Docker Desktop'dagi muammo: Linux server'da yoziladigan qatlam doimiy hisoblanadi"
    answer: 1
    explain: "Yoziladigan qatlam konteyner hayoti bilan bog'liq: `docker rm` bilan yo'qoladi. Katta ma'lumot fayllarida copy-up katta xarajat. Volume (bind mount yoki named volume) overlay'dan tashqarida to'g'ridan-to'g'ri fayl tizimiga yozadi (16-dars)."
task:
  title: "Copy-up hajmini hisoblash"
  prompt: |
    `upperBytes(lower, steps)` funksiyasini yozing. `lower` - image'dagi fayllar (`{ yo'l: bayt hajmi }`), `steps` - konteyner ichida bajarilgan amallar ketma-ketligi. Natija: amallardan keyin yoziladigan qatlamdagi (upperdir) fayllar hajmi yig'indisi (baytlarda).

    Qoidalar (overlayfs va laboratoriya modeli):
    - `{ op: "create", path, bytes }`: yangi fayl, upper'da `bytes` hajmda (mavjud bo'lsa ustiga yoziladi).
    - `{ op: "append", path, bytes }`: faylga `bytes` qo'shadi. Fayl lower'da bo'lib upper'da yo'q bo'lsa, avval butun fayl upper'ga ko'chiriladi (copy-up), keyin `bytes` qo'shiladi. Upper'da bor bo'lsa, faqat `bytes` qo'shiladi.
    - `{ op: "chmod", path }`: hajm o'zgarmaydi, lekin lower'dagi fayl copy-up qilinadi (upper'da bo'lmasa).
    - `{ op: "rm", path }`: upper'dagi nusxa o'chiriladi (bo'lsa). Whiteout hajmi 0.

    Starter faqat qo'shilgan baytlarni sanaydi va copy-up'ni hisobga olmaydi. Testlar real o'lchovdagi holatni (50 MB fayl: chmod, keyin rm) va `ops.overlay.container` natijasini tekshiradi.
  lang: ts
  starter: |
    type Step = { op: "create" | "append" | "chmod" | "rm"; path: string; bytes?: number };

    // Upper (yoziladigan qatlam) hajmi: lower'dagi fayl birinchi o'zgarganda butun hajmda ko'chiriladi.
    function upperBytes(lower: Record<string, number>, steps: Step[]): number {
      const upper = new Map<string, number>();
      for (const s of steps) {
        // TODO: append va chmod lower'dagi faylni copy-up qiladi; rm upper'dagi nusxani o'chiradi
        if (s.op === "create" || s.op === "append") upper.set(s.path, (upper.get(s.path) ?? 0) + (s.bytes ?? 0));
      }
      let total = 0;
      for (const v of upper.values()) total += v;
      return total;
    }

    const lower = { "/data/big.bin": 50_000_000, "/etc/passwd": 709 };
    console.log(upperBytes(lower, [{ op: "chmod", path: "/data/big.bin" }]));
    console.log(upperBytes(lower, [{ op: "append", path: "/etc/passwd", bytes: 30 }]));
  solution: |
    type Step = { op: "create" | "append" | "chmod" | "rm"; path: string; bytes?: number };

    // Upper (yoziladigan qatlam) hajmi: lower'dagi fayl birinchi o'zgarganda butun hajmda ko'chiriladi.
    function upperBytes(lower: Record<string, number>, steps: Step[]): number {
      const upper = new Map<string, number>();
      const copyUp = (path: string) => {
        if (!upper.has(path) && path in lower) upper.set(path, lower[path]);
      };
      for (const s of steps) {
        if (s.op === "create") upper.set(s.path, s.bytes ?? 0);
        else if (s.op === "append") {
          copyUp(s.path);
          upper.set(s.path, (upper.get(s.path) ?? 0) + (s.bytes ?? 0));
        } else if (s.op === "chmod") copyUp(s.path);
        else upper.delete(s.path);
      }
      let total = 0;
      for (const v of upper.values()) total += v;
      return total;
    }

    const lower = { "/data/big.bin": 50_000_000, "/etc/passwd": 709 };
    console.log(upperBytes(lower, [{ op: "chmod", path: "/data/big.bin" }]));
    console.log(upperBytes(lower, [{ op: "append", path: "/etc/passwd", bytes: 30 }]));
  solutionNotes: |
    - Copy-up faqat fayl upper'da yo'q va lower'da bor bo'lgandagina bajariladi, shuning uchun uni `copyUp` yordamchisiga ajratish va `append` hamda `chmod` ikkalasida chaqirish kifoya. Takroriy `append` qayta ko'chirmaydi.
    - `create` yangi nom yoki ustiga yozish: hajm `bytes`ning o'ziga teng (qo'shilmaydi). Faqat `append` qo'shadi.
    - `rm` upper'dagi nusxani o'chiradi, lower'dagi asl fayl esa image'da qoladi va whiteout hajmsiz hisoblanadi. Shu sababli copy-up qilingan faylni o'chirsangiz upper hajmi qaytib kamayadi (real o'lchovda 50MB dan 12.3kB gacha).
    - Bu hisob faqat fayl ma'lumotlari hajmi: katalog yozuvlari va metadata (kilobaytlar) hisobga olinmaydi.
  checklist:
    - "create upper'da bytes hajmini beradi"
    - "append lower'dagi faylni birinchi marta to'liq hajmda ko'chiradi, keyin faqat qo'shilgan baytlar"
    - "chmod hajmni o'zgartirmaydi, lekin copy-up qiladi"
    - "rm upper'dagi nusxani o'chiradi"
---

## Muammo

`ingest-api` konteyneri bir hafta ishlagandan keyin node'ning diski to'ldi. Dasturchi `docker exec` bilan konteynerga kirdi: ilova o'z log'ini `/app/logs/ingest.log`ga yozgan, fayl 14 GB. Image'ning o'zi esa 180 MB. Bu 14 GB qayerda turibdi? `df` host'da `/var/lib/docker` ostida ekanini ko'rsatdi. Konteynerni to'xtatib `docker rm` qilgach, joy qaytdi, log esa yo'qoldi.

Boshqa holat: CI'da `npm ci` ketidan `rm -rf node_modules/.cache` yozilgan, lekin image hajmi bir MB ham kamaymadi. Yana bir holat: konteynerda 50 MB'lik fayl image'dan o'qiladi, bitta `chmod` yoki `chown` buyrug'idan keyin diskdan 50 MB ko'proq joy ketdi.

Bularning barchasi bitta mexanizmning natijasi: konteynerning fayl tizimi overlayfs va u qanday qilib o'zgarmas layer'lar ustida yoziladigan qatlam hosil qiladi. Linux kursining 71 va 97-darslari overlayfs'ni kernel nuqtai nazaridan o'rgatgan (mount parametrlari, qo'lda `mount -t overlay`). Bu dars Docker va containerd uni qanday ishlatishini, image layer'lari bilan qanday bog'langanini va production uchun nimani anglatishini ko'rsatadi.

## Asosiy g'oya

Overlayfs bir nechta katalogni bitta ko'rinishga birlashtiradi. Mount to'rtta narsadan iborat:

| Parametr | Vazifa |
|---|---|
| `lowerdir` | Bir yoki bir nechta o'qiladigan pastki qatlam, `:` bilan ajratiladi (chapdagisi eng yuqori) |
| `upperdir` | Yoziladigan qatlam: yangi va o'zgargan fayllar shu yerga tushadi |
| `workdir` | Overlayfs'ning ichki ish katalogi, upperdir bilan bir fayl tizimida bo'lishi shart |
| merged | Mount nuqtasi: birlashtirilgan ko'rinish, konteyner shuni `/` sifatida ko'radi |

Konteyner uchun containerd image'ning har layer'ini alohida snapshot (katalog) sifatida ochadi. Ular `lowerdir` bo'ladi, konteynerning o'z bo'sh snapshot'i esa `upperdir`. Image layer'lari hech qachon o'zgarmaydi, shuning uchun yuzta konteyner bir xil `lowerdir`larni bo'lishadi va har biri o'z `upperdir`ini oladi.

```mermaid
flowchart TD
  M["merged (/): konteyner ko'radigan"] --- U["upperdir: konteynerning yoziladigan qatlami"]
  U --- L1["lowerdir: -init qatlami (hostname, resolv.conf)"]
  L1 --- L2["lowerdir: image layer 4 (RUN)"]
  L2 --- L3["lowerdir: image layer 3 (COPY)"]
  L3 --- L4["lowerdir: image layer 1 (base)"]
```

### Qidirish qoidasi

Fayl so'ralganda overlayfs qatlamlarni yuqoridan pastga ko'radi (upper, keyin lower'lar) va birinchi topilganini qaytaradi. Ikki qatlamda bir xil nomli **katalog** bo'lsa, ular birlashtiriladi (ichidagi nomlar yig'iladi). Bir xil nomli **fayl** bo'lsa, yuqoridagisi pastdagisini yashiradi. Shuning uchun konteyner yuzta fayldan iborat image'ni bir lahzada ko'radi: nusxalash yo'q, faqat qidirish.

### Copy-up

Lower qatlam o'qiladigan. Konteyner lower'dagi faylni o'zgartirmoqchi bo'lsa, overlayfs avval uni upper'ga ko'chiradi (copy-up), keyin yozishni upper'dagi nusxada bajaradi. Kernel hujjatiga ko'ra bu faylni yozish uchun ochishda yoki metadata o'zgartirishda (`chmod`, `chown`) sodir bo'ladi, hard link yaratish ham shunday. Ko'chirish tartibi: avval ota kataloglar upper'da yaratiladi, keyin xuddi shu metadata (egasi, rejimi, vaqtlar) bilan obyekt, so'ng fayl ma'lumotlari va oxirida extended attribute'lar. Ko'chirgandan keyin faylga murojaat to'g'ridan-to'g'ri upper'dagi nusxaga ketadi.

Muhim jihat: ko'chirish **butun fayl** bo'yicha. 50 MB faylga bir bayt qo'shsangiz ham, 50 MB upper'ga ko'chiriladi. Hujjatda aytilganidek, ko'chirish ba'zan keraksiz bo'lishi mumkin: fayl yozish uchun ochilsa-yu, ma'lumot o'zgarmasa ham u ko'chirilgan bo'ladi.

### Whiteout va opaque

Overlayfs qatlamlarni tahrirlamaydi, shuning uchun lower'dagi nomni o'chirish uchun upper'da maxsus belgi qo'yadi:

- **Whiteout** - upper'dagi 0/0 device raqamli character device (yoki `trusted.overlay.whiteout` xattr'li nol hajmli fayl). Shu nom lower'lardan yashiriladi.
- **Opaque katalog** - upper'dagi katalogda `trusted.overlay.opaque=y` xattr'i. Pastdagi qatlamlardagi shu nomli katalog tarkibi birlashtirilmaydi, faqat upper tarkibi ko'rinadi.

OCI layer tar'ida bu belgilar boshqacha yoziladi: `.wh.<nom>` va `.wh..wh..opq` (9-dars). Image layer ochilganda shu belgilar snapshotter tomonidan overlayfs'ning o'z belgilariga o'giriladi.

## Chuqurroq: overlayfs'ning chegaralari

**`metacopy`.** Kernelda ixtiyoriy `metacopy` imkoniyati bor: yoqilsa `chmod` kabi metadata o'zgarishi faqat metadata'ni ko'chiradi, ma'lumot esa fayl yozish uchun ochilganda ko'chiriladi. Kernel hujjati uni ishonchsiz upper/lower bilan ishlatmaslikni tavsiya qiladi. Quyidagi real o'lchovda `chmod` 50 MB'ni to'liq ko'chirdi, ya'ni bu muhitda Docker konteynerlari uchun metacopy ishlamaydi.

**Katalogni qayta nomlash.** Lower'dagi katalogni `mv` bilan qayta nomlash overlayfs'da `redirect_dir` yoqilmagan bo'lsa `EXDEV` xatosini qaytaradi. `mv` va ko'p asboblar buni rekursiv nusxalash va o'chirish bilan hal qiladi: katta katalogda kutilmagan sekinlik va upper hajmining o'sishi.

**Layer soni.** Har qo'shimcha layer qidirish yo'liga yana bir qatlam qo'shadi: fayl topilguncha yuqoridan pastga hamma `lowerdir` ko'riladi. Shuning uchun keraksiz ko'p layer'dan qochish kerak (ularning har biri 9-darsda ko'rilgan alohida blob va snapshot ham).

**Yozuv narxi.** Birinchi yozishda copy-up bor, undan keyin upper'dagi fayl bilan ishlash overlay'siz fayl tizimiga yaqin. Lekin har `open` va `stat` ko'p qatlamli qidirish qiladi, shuning uchun juda ko'p mayda fayllar (masalan, `node_modules` ichida) birinchi o'qishda sekinroq bo'lishi mumkin; keyin dentry cache yordam beradi.

**Docker 29.** Bu muhitda Docker image va snapshot'larni containerd image store orqali boshqaradi: `docker info`da `Storage Driver: overlayfs` va `driver-type: io.containerd.snapshotter.v1` chiqadi. Klassik `overlay2` driver'i ham mavjud va xuddi shu kernel overlayfs'dan foydalanadi. Ikkala holda ham konteyner `/`i overlayfs mount'i.

## Misol: haqiqiy konteyner overlay'i

Yangi konteyner ishga tushiramiz va bir nechta o'zgarish qilamiz: faylga qo'shamiz, `chmod`, o'chirish, yangi fayl, katalogni qayta yaratish:

```bash
docker run -d --name l10-demo l7-alpine:3.22 sleep 300 >/dev/null
docker exec l10-demo sh -c 'echo "# izoh" >> /etc/passwd; chmod 700 /sbin/apk; rm /etc/motd; mkdir /app; echo hi > /app/new.txt; rm -rf /home; mkdir /home; echo x > /home/a'
docker diff l10-demo
```

```text
C /etc
C /etc/passwd
D /etc/motd
C /sbin
C /sbin/apk
A /app
A /app/new.txt
C /home
A /home/a
```

`docker diff` konteyner qatlamidagi o'zgarishlarni beradi: `A` (qo'shilgan), `C` (o'zgargan, jumladan o'zgargan fayllarning ota kataloglari), `D` (o'chirilgan). Endi host'dan overlay mount'iga qaraymiz:

```bash
PID=$(docker inspect -f '{{.State.Pid}}' l10-demo)
grep " / / " /proc/$PID/mountinfo | sed 's#/var/lib/docker/containerd/daemon/io.containerd.snapshotter.v1.overlayfs#<snap>#g' | cut -d' ' -f5-
```

```text
/ rw,relatime - overlay overlay rw,lowerdir=<snap>/snapshots/938/fs:<snap>/snapshots/57/fs,upperdir=<snap>/snapshots/939/fs,workdir=<snap>/snapshots/939/work
```

Konteynerning `/` i `overlay` turidagi mount: ikkita `lowerdir` (938 - Docker qo'shadigan `-init` qatlami, 57 - alpine layer'i), `upperdir` 939 va unga mos `workdir`. Har bir raqam containerd snapshot'i. Snapshot'lar zanjirini containerd'dan so'raymiz (`<id>` - konteyner ID):

```bash
ID=$(docker inspect -f '{{.Id}}' l10-demo)
ctr -a /run/docker/containerd/containerd.sock -n moby snapshots ls 2>/dev/null | grep "^$ID" | sed -E "s/$ID/<id>/g; s/(sha256:[0-9a-f]{12})[0-9a-f]{52}/\1/g"
```

```text
<id>       <id>-init                      Active
<id>-init  sha256:fdc5834cb53a            Committed
```

Konteyner snapshot'i `Active` (yoziladigan), uning ota snapshot'i `<id>-init` va uning ota snapshot'i image layer'ining `chainID`si (9-dars). Upper qatlam ichini ko'ramiz:

```bash
U=$(grep " / / " /proc/$PID/mountinfo | grep -o 'upperdir=[^,]*' | cut -d= -f2)
find $U -mindepth 1 -printf '%y %s %P\n' | sort -k3
python3 -c "import os,sys; print('home xattr:', os.listxattr(sys.argv[1]), os.getxattr(sys.argv[1], 'trusted.overlay.opaque'))" $U/home
```

```text
d 4096 app
f 3 app/new.txt
d 4096 etc
c 0 etc/motd
f 709 etc/passwd
d 4096 home
f 2 home/a
d 4096 sbin
f 69648 sbin/apk
home xattr: ['trusted.overlay.opaque'] b'y'
```

Hamma narsa ko'rinib turibdi. `etc/motd` - tur `c` (character device) va hajmi 0: bu whiteout. `etc/passwd` 709 bayt (copy-up qilingan va unga qo'shilgan). `sbin/apk` - `chmod 700` ning natijasi: butun 69648 baytlik fayl upper'ga ko'chgan, mazmuni o'zgarmagan. `home` katalogida `trusted.overlay.opaque=y`: pastdagi (bo'sh) `/home` tarkibi endi birlashtirilmaydi. Image layer'ining o'zi esa hech qayerda o'zgarmagan.

Copy-up narxini kattaroq fayl bilan o'lchaymiz. Image'ga 50 MB fayl qo'shamiz va konteynerda ketma-ket `chmod` va `rm` qilamiz, har qadamda `docker ps -s`:

```bash
mkdir -p /tmp/l10 && cd /tmp/l10
printf 'FROM l7-alpine:3.22\nRUN mkdir /data && head -c 50000000 /dev/urandom > /data/big.bin\n' > Dockerfile
docker build -q -t l10-big:1 . >/dev/null && docker run -d --name l10-big l10-big:1 sleep 300 >/dev/null
for step in "true" "chmod 600 /data/big.bin" "rm /data/big.bin"; do
  docker exec l10-big sh -c "$step"
  printf '%-26s ' "$step"; docker ps -s --filter name=l10-big --format 'size={{.Size}}'
done
```

```text
true                       size=4.1kB (virtual 59MB)
chmod 600 /data/big.bin    size=50MB (virtual 109MB)
rm /data/big.bin           size=12.3kB (virtual 59MB)
```

`size` - konteynerning yoziladigan qatlami, `virtual` - image bilan birga. `chmod` mazmunni o'zgartirmadi, lekin upper 4.1 kB'dan 50 MB'ga o'sdi: butun fayl copy-up qilindi. `rm` upper'dagi nusxani yo'qotdi va whiteout qoldirdi, upper deyarli bo'shadi, `virtual` esa image'ning o'z hajmiga (59 MB) qaytdi: asl fayl image layer'ida qoladi.

### Laboratoriya: copy-up, whiteout va layer'larda o'chirish

Xuddi shu o'lchovni modelda takrorlaymiz va image tarkibida o'chirishni ko'ramiz. Birinchi blok: konteyner qatlami (copy-up va whiteout), ikkinchi: 3 layer'li image, uchinchisida 50 MB fayl ikkinchi layer'da yaratilib, uchinchisida o'chiriladi:

```ops run
const base = ops.oci.layer({ "/bin/busybox": { content: "ELF", mode: 0o755, size: 808712 }, "/etc/passwd": "root:x:0:0::/root:/bin/sh\n" });
const big = ops.oci.layer({ "/data/big.bin": { content: "x", size: 50_000_000 } });
const rm = ops.oci.layer({ "/data/big.bin": { whiteout: true } });

const c = ops.overlay.container([base, big]);
console.log("upper boshida:", ops.bytesHuman(c.upperSize()));
c.chmod("/data/big.bin", 0o600);
console.log("chmod'dan keyin:", ops.bytesHuman(c.upperSize()), "| copy-up:", JSON.stringify(c.copyUps));
c.remove("/data/big.bin");
console.log("rm'dan keyin:", ops.bytesHuman(c.upperSize()), "|", c.diff().join(" | "));

const withRm = ops.oci.image({ layers: [base, big, rm] });
const without = ops.oci.image({ layers: [base] });
console.log("image hajmi: base", ops.bytesHuman(without.size), "| base+big+rm", ops.bytesHuman(withRm.size));
console.log("birlashtirilgan ko'rinishda big.bin:", ops.overlay.merge(withRm.layers).has("/data/big.bin"));
```

```text
upper boshida: 0
chmod'dan keyin: 47.7Mi | copy-up: [{"path":"/data/big.bin","size":50000000}]
rm'dan keyin: 0 | C /data | D /data/big.bin
image hajmi: base 808Ki | base+big+rm 48.5Mi
birlashtirilgan ko'rinishda big.bin: false
```

Birinchi uch qator real o'lchovni takrorlaydi: `chmod` butun 50 MB'ni upper'ga ko'chirdi (47.7 MiB = 50 000 000 bayt), `rm` esa uni qaytarib bo'shatdi va `D` whiteout qoldirdi. Oxirgi ikki qator Dockerfile'dagi holatni ko'rsatadi: fayl ikkinchi layer'da yaratilib, uchinchisida o'chirilgan image'da fayl ko'rinmaydi (`false`), lekin image hajmi 48.5 MiB: whiteout layer'i joy ochmaydi. Haqiqiy `docker pull`da bu 50 MB tarmoq orqali ham yuklanadi.

Opaque katalog va whiteout birgalikda ishlashini birlashtirilgan ko'rinishda tekshiramiz. Pastki layer'da `/etc` ichida ikki fayl va `/tmp/x` bor. Yuqori layer `/etc`ni opaque qiladi va yangi `c.conf` qo'shadi, `/tmp/x`ni o'chiradi:

```ops run
const lower = ops.oci.layer({ "/etc/a.conf": "A", "/etc/b.conf": "B", "/tmp/x": "x" });
const upper = ops.oci.layer({ "/etc/": { opaque: true }, "/etc/c.conf": "C", "/tmp/x": { whiteout: true } });
const view = ops.overlay.merge([lower, upper]);
console.log([...view.keys()].sort().join(" "));
console.log("upper tar yozuvlari:", ops.oci.untar(upper.bytes).map((e) => e.type + " " + e.path).join(", "));
```

```text
/ /etc /etc/c.conf /tmp
upper tar yozuvlari: opaque /etc, file /etc/c.conf, dir /tmp, whiteout /tmp/x
```

`/etc` ichida faqat `c.conf` ko'rinadi: `a.conf` va `b.conf` pastki layer'da bor, lekin opaque katalog ularni yashirgan. `/tmp` katalogi qoladi, ichidagi `x` esa whiteout tufayli yo'q.

### Mashq: copy-up hajmi

Real o'lchovdagi qoidani funksiyaga aylantiring. Starter faqat qo'shilgan baytlarni sanaydi, shuning uchun `chmod` va birinchi `append`dagi copy-up hajmini yo'qotadi:

```ops run
type Step = { op: "create" | "append" | "chmod" | "rm"; path: string; bytes?: number };

// Upper (yoziladigan qatlam) hajmi: lower'dagi fayl birinchi o'zgarganda butun hajmda ko'chiriladi.
function upperBytes(lower: Record<string, number>, steps: Step[]): number {
  const upper = new Map<string, number>();
  for (const s of steps) {
    // TODO: append va chmod lower'dagi faylni copy-up qiladi; rm upper'dagi nusxani o'chiradi
    if (s.op === "create" || s.op === "append") upper.set(s.path, (upper.get(s.path) ?? 0) + (s.bytes ?? 0));
  }
  let total = 0;
  for (const v of upper.values()) total += v;
  return total;
}

const lower = { "/data/big.bin": 50_000_000, "/etc/passwd": 709 };
console.log(upperBytes(lower, [{ op: "chmod", path: "/data/big.bin" }]));
console.log(upperBytes(lower, [{ op: "append", path: "/etc/passwd", bytes: 30 }]));
```

```ops test
const low = { "/data/big.bin": 50_000_000, "/etc/passwd": 709, "/app/a.js": 1000 };
check("chmod butun faylni ko'chiradi (50 MB)", () => upperBytes(low, [{ op: "chmod", path: "/data/big.bin" }]) === 50_000_000);
check("chmod, keyin rm: upper bo'shaydi", () => upperBytes(low, [{ op: "chmod", path: "/data/big.bin" }, { op: "rm", path: "/data/big.bin" }]) === 0);
check("append: butun fayl + qo'shilgan baytlar, ikkinchi append qayta ko'chirmaydi", () => upperBytes(low, [{ op: "append", path: "/etc/passwd", bytes: 30 }, { op: "append", path: "/etc/passwd", bytes: 20 }]) === 709 + 50);
check("yangi fayl: create hajmi; lower'da yo'q faylga append faqat qo'shilgan baytlar", () => upperBytes(low, [{ op: "create", path: "/tmp/new", bytes: 100 }, { op: "append", path: "/tmp/log", bytes: 40 }]) === 140);
check("rm lower'dagi, upper'da yo'q faylda hajm qo'shmaydi", () => upperBytes(low, [{ op: "rm", path: "/app/a.js" }]) === 0);
check("ops.overlay modeli bilan bir xil", () => {
  const c = ops.overlay.container([ops.oci.layer({ "/data/big.bin": { content: "x", size: 50_000_000 }, "/etc/passwd": { content: "r".repeat(709) } })]);
  c.append("/etc/passwd", "y".repeat(30)).chmod("/data/big.bin", 0o600);
  return c.upperSize() === upperBytes({ "/data/big.bin": 50_000_000, "/etc/passwd": 709 }, [{ op: "append", path: "/etc/passwd", bytes: 30 }, { op: "chmod", path: "/data/big.bin" }]);
});
```

## Qachon qo'llamaslik kerak

- **Doimiy va yozuvi ko'p ma'lumot overlay'da.** PostgreSQL ma'lumot katalogi, queue fayllari, yuklangan foydalanuvchi fayllari konteynerning yoziladigan qatlamida turmasligi kerak: konteyner o'chirilganda yo'qoladi, katta fayllarda birinchi yozish copy-up narxini oladi. Volume yoki bind mount ishlating (16-dars): ular overlay'ni chetlab to'g'ridan-to'g'ri fayl tizimiga yozadi.
- **Log'larni konteyner fayl tizimiga yig'ish.** Yuqoridagi 14 GB log aynan shu. 12-factor'ga ko'ra log'lar `stdout`ga yozilishi kerak (101-dars), logging driver ularni boshqaradi va yoziladigan qatlam o'smaydi.
- **Layer'da o'chirib hajm tejash.** `RUN rm` keyingi layer'da whiteout yaratadi, hajm kamaymaydi. Vaqtinchalik fayllarni ularni yaratgan bitta `RUN` ichida o'chiring yoki multi-stage ishlating (19-dars).
- **Overlayfs va barcha fayl tizimi xususiyatlari.** Overlay ustidagi `st_dev` va `st_ino` qiymatlari barqaror bo'lmasligi mumkin, `rename` katalogda `EXDEV` berishi mumkin, upper qatlam `trusted.*` yoki `user.*` xattr'larini va to'g'ri `d_type`ni qo'llaydigan fayl tizimida bo'lishi shart (NFS mos emas, kernel hujjati).
- **"Konteyner fayl tizimi tez, chunki nusxalanmaydi" deb o'ylash.** Birinchi yozishdagi copy-up katta fayllarda sezilarli kechikish beradi, yangi (hali o'zgartirilmagan) fayllarni o'qish esa qatlamlar bo'ylab qidirishni talab qiladi.

## Production'da

- **Konteyner qatlami hajmini kuzating.** `docker ps -s` yoki `docker system df -v` har konteynerning yoziladigan qatlam hajmini beradi (`SIZE` ustuni). Kubernetes'da bu ephemeral storage: `kubectl describe node`da `ephemeral-storage` va pod'dagi `resources.limits.ephemeral-storage`; limit oshganda kubelet pod'ni evict qiladi (56 va 58-darslar).
- **O'zgarishlarni ko'rish.** `docker diff <konteyner>` konteyner ichida qaysi fayllar o'zgarganini beradi: kutilmagan `A` yoki `C` ko'p bo'lsa, ilova fayl tizimiga yozyapti. `--read-only` flag'i va `--tmpfs /tmp` bilan root filesystem'ni faqat o'qiladigan qiling: ilova qaerga yozishini aniq ko'rsatishga majbur qiladi (15-16 darslar).
- **Image'ni layer ma'noda loyihalash.** Tez o'zgaradigan fayllar (kod) pastki layer'lardan keyin kelsin (kam o'zgaradigan `node_modules` pastda), vaqtinchalik fayllar bitta `RUN` ichida yaratilib o'chirilsin, `chown -R` va katta `chmod` alohida `RUN`da bo'lmasin: ular butun daraxtni yangi layer'ga ko'chiradi (`COPY --chown`).
- **Disk to'lsa.** `/var/lib/docker` (yoki containerd'ning `snapshots/`) hajmi o'sayotgan bo'lsa: to'xtatilgan konteynerlar (`docker ps -a`), ishlatilmayotgan image'lar va bitta konteynerdagi katta upper. Bitta konteyner uchun `docker ps -s`, umumiy uchun `docker system df`.
- **Checklist:** ilova faqat `stdout` va volume'ga yozadi, `docker diff` ni deploy'dan keyin tekshirdingiz, `ephemeral-storage` limiti qo'yilgan, Dockerfile'da o'chirish yaratgan `RUN` ichida, root filesystem iloji bo'lsa `read-only`.

Darsda yaratilgan konteyner va image'larni tozalaymiz:

```bash
docker rm -f l10-demo l10-big >/dev/null; docker rmi l10-big:1 >/dev/null; rm -rf /tmp/l10
```

## Xulosa

- Konteyner `/`i overlayfs mount'i: image layer'lari `lowerdir` (o'qiladigan, ko'p konteyner uchun umumiy), konteynerning o'z snapshot'i `upperdir` (yoziladigan). Image layer'lari hech qachon o'zgarmaydi.
- Lower'dagi fayl birinchi marta yozish yoki metadata o'zgartirish uchun ochilganda butun hajmda upper'ga ko'chiriladi (copy-up): 50 MB fayl uchun `chmod` ham upper'ni 50 MB'ga oshiradi.
- O'chirish whiteout (upper'da 0/0 character device), katalogni almashtirish opaque xattr (`trusted.overlay.opaque=y`) bilan ifodalanadi. Lower'dagi asl baytlar tegilmaydi.
- Image layer'ida o'chirish hajmni kamaytirmaydi: whiteout faqat ko'rinishni yashiradi. Vaqtinchalik fayllarni yaratgan `RUN` ichida o'chiring yoki multi-stage ishlating.
- Konteynerning yoziladigan qatlami konteyner bilan birga yo'qoladi va katta fayllarda copy-up narxiga ega: doimiy va yozuvi ko'p ma'lumot volume'da, log'lar `stdout`da bo'lsin.
- `docker diff`, `docker ps -s` va `docker system df` bilan qatlam hajmi va o'zgarishlarini kuzating, Kubernetes'da ephemeral storage limitlari bilan.
