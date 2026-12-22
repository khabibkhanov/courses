---
n: 16
slug: storage
title: "Volume va storage: bind mount, named volume va tmpfs"
summary: "Konteynerning yozish layer'i konteyner bilan birga o'ladi: `docker rm` dan keyin ma'lumot yo'q. Uchta mount turi: named volume (Docker boshqaradi, `/var/lib/docker/volumes/`), bind mount (host yo'li, huquqlar host bilan bir xil) va tmpfs (faqat xotirada). Real Docker 29 da: yozish layer'i hajmi, volume'ning konteyner o'chgandan keyin saqlanishi, `-v` va `--mount` farqi, `ro`, UID to'qnashuvi, tmpfs `size`, `--read-only`, image'dagi `VOLUME` va birinchi to'ldirish (copy), anonim volume'lar chiqindisi. overlayfs copy-up qiymati laboratoriyada hisoblanadi."
duration: 55
sources:
  - id: docker-storage
    note: "Docker storage umumiy ko'rinishi: yozish layer'i, volume, bind mount, tmpfs"
  - id: docker-volumes
    note: "Volumes: yaratish, birinchi ishlatishda to'ldirish, anonim volume'lar, o'chirish"
  - id: docker-bind-mounts
    note: "Bind mounts: -v va --mount farqi, mavjud bo'lmagan yo'l, readonly, image kontentini yashirish"
  - id: docker-tmpfs
    note: "tmpfs mounts: faqat xotirada, size va mode, konteyner to'xtaganda yo'qoladi"
quiz:
  - q: "`worker` konteyneri `/data/queue.db` ga yozadi. Image yangilanishi uchun `docker rm -f worker` va yangi `docker run` qilindi, ma'lumot yo'qoldi. Nega?"
    options:
      - "Ma'lumot image layer'iga yozilgan va yangi image o'sha eski layer'ni almashtirgan"
      - "Fayl konteynerning yozish layer'ida edi, u konteyner bilan o'chadi"
      - "`rm -f` konteyner bilan birga unga ulangan named volume'larni ham o'chirib tashlagan"
      - "`/data` vaqtinchalik katalog bo'lgani uchun Docker uni har ishga tushirishda tozalaydi"
    answer: 1
    explain: "Konteyner yozishlari image'ning read-only layer'lari ustidagi upper (writable) layer'ga tushadi va `docker rm` bilan yo'qoladi. Real o'lchovda `/data.txt` yangi konteynerda yo'q edi. Volume konteynerdan mustaqil yashaydi."
  - q: "`docker run -v /srv/exports:/exports api` da `/srv/exports` host'da yo'q. `--mount type=bind,source=/srv/exports,target=/exports` bilan esa xato chiqdi. Farq nimada?"
    options:
      - "`-v` yo'q host yo'lini yaratadi, `--mount` esa xato beradi"
      - "`-v` named volume uchun, host yo'li berilsa mount qilmaydi"
      - "`--mount` yo'q yo'lni yaratadi, lekin ruxsatlarni tekshirib to'xtaydi"
      - "Ikkalasi bir xil, xato host'dagi huquq tufayli chiqqan"
    answer: 0
    explain: "Real o'lchovda `-v /tmp/l16/yoq2:/x` katalogni `root` egaligida yaratdi, `--mount type=bind,source=/tmp/l16/yoq` esa `bind source path does not exist` xatosi bilan to'xtadi. Noto'g'ri yozilgan yo'l `-v` bilan jimgina bo'sh katalog bo'lib qoladi: bu xato yashirinadi."
  - q: "Dev'da `docker run -v $PWD:/app api` qilinganda image ichidagi `/app/node_modules` yo'qolib, `Cannot find module` xatosi chiqdi. Sabab?"
    options:
      - "npm cache buzilgan: host'dagi cache image ichidagi modullarga mos kelmayapti"
      - "Bind mount `.js` fayllarni uzatadi, `node_modules` ichidagi binarlarni esa tashlab ketadi"
      - "Bind mount image'dagi `/app`ni yashiradi: konteyner host katalogini ko'radi"
      - "`docker run -v` image'dagi `node_modules`ni layer'dan butunlay o'chirib yuboradi"
    answer: 2
    explain: "Mount nuqtasidagi mavjud kontent mount ostida yashirinadi (real o'lchovda bo'sh bind katalogda `ls /seed` 0 ta fayl berdi). Yechim: `node_modules` uchun alohida anonim yoki named volume mount qilish, yoki kodni mount qilmaslik."
  - q: "`--tmpfs /run:size=8m` bilan ishga tushirilgan konteynerda 9 MB yozishga urinildi. Nima bo'ladi?"
    options:
      - "Docker yozuv hajmiga qarab `size` limitini avtomatik ravishda 16 MB gacha oshiradi"
      - "Kernel konteynerning asosiy jarayonini OOM killer bilan darhol o'ldiradi"
      - "8 MB dan ortiq qismi konteynerning yozish layer'iga, diskka yozib qo'yiladi"
      - "Yozuv 8 MB da `No space left on device` xatosi bilan to'xtab qoladi"
    answer: 3
    explain: "Real o'lchovda `df` 8.0M, 100% ko'rsatdi va `dd` 8388608 bayt yozdi. tmpfs xotirada yashaydi va konteyner to'xtaganda yo'qoladi; `size` yo'q bo'lsa u host xotirasining yarmigacha o'sishi mumkin (Linux kursi, 71-dars)."
  - q: "Konteyner `postgres` image'idan `-v` siz ishga tushirildi, keyin `docker rm -f` qilindi. Bir necha oy o'tib diskda yuzlab GB `/var/lib/docker/volumes/<64 hex>/_data` to'planib qoldi. Sabab?"
    options:
      - "Postgres WAL va log fayllari konteyner o'chgandan keyin ham o'sishda davom etgan"
      - "Image'dagi `VOLUME` anonim volume yaratadi, `-v`siz `rm` uni qoldiradi"
      - "`rm -f` image layer'larini volume katalogiga nusxalab, zaxira sifatida saqlab qo'yadi"
      - "Bular o'chirilgan konteynerlarning overlayfs yozish layer'lari, ular `_data`da yig'iladi"
    answer: 1
    explain: "Image'da `VOLUME` e'lon qilingan bo'lsa (postgres:18 da `/var/lib/postgresql`) va `-v` berilmasa Docker anonim volume yaratadi. `docker rm` uni qoldiradi (faqat `docker rm -v` yoki `docker run --rm` o'chiradi). Real o'lchovda `com.docker.volume.anonymous` yorlig'li volume `rm -f` dan keyin qoldi."
  - q: "Bind mount qilingan host katalogiga `-u 1000:1000` bilan yozishga urinildi va `Permission denied` chiqdi. Katalog egasi `root`. Nima qilish kerak?"
    options:
      - "Docker Engine'ni yangilash: u bind mount huquqlarini konteyner UID'iga moslaydi"
      - "Bind mount'ga `ro` qo'shish: shunda konteyner egalik tekshiruvisiz ishlay oladi"
      - "`--privileged` qo'shish: bind mount'ga yozishga ruxsat beradigan boshqa yo'l yo'q"
      - "Host'da katalog egasini yoki konteynerning `--user` qiymatini bir-biriga moslashtirish"
    answer: 3
    explain: "Bind mount'da konteyner host fayllarini ularning haqiqiy UID/GID bilan ko'radi; konteynerdagi `1000` host'dagi `1000` bilan bir xil. Real o'lchovda `root` egali katalogga 1000 yoza olmadi, root yozgan fayl esa host'da `0 0` bilan qoldi (user namespace remap bo'lmaganda)."
task:
  title: "Yozish layer'ining hajmini hisoblash"
  prompt: |
    overlayfs copy-up qoidasini kodlang: `upperBytes(lower, steps)` konteynerning yozish layer'i (upper) hajmini qaytaradi.

    - `lower` - image'dagi fayllar: yo'l -> hajm (bayt).
    - `steps` - ketma-ket amallar: `append` (faylga `bytes` qo'shish), `chmod` (faqat ruxsat), `create` (yangi fayl yoki mavjud upper faylni `bytes` hajmli qilib almashtirish), `remove` (o'chirish).
    - `append` va `chmod` lower'dagi faylga birinchi tegishda **butun faylni** upper'ga ko'chiradi (copy-up), keyin `append` `bytes` qo'shadi.
    - `remove` upper'dagi nusxani yo'q qiladi (whiteout hajmi hisobga olinmaydi).

    Starter faqat `append` va `create` baytlarini qo'shadi (copy-up'siz). Testlar copy-up, chmod, o'chirish va `ops.overlay.container` natijasi bilan mosligini tekshiradi.
  lang: ts
  starter: |
    type Step = { op: "append" | "chmod" | "create" | "remove"; path: string; bytes?: number };

    // Konteyner yozish layer'ining hajmi (bayt).
    function upperBytes(lower: Record<string, number>, steps: Step[]): number {
      // TODO: lower'dagi faylga birinchi tegishda butun hajm upper'ga ko'chadi (copy-up)
      let total = 0;
      for (const s of steps) {
        if (s.op === "append" || s.op === "create") total += s.bytes ?? 0;
      }
      return total;
    }

    const lower = { "/etc/app.conf": 4_000_000, "/data/seed.db": 50_000_000 };
    console.log(upperBytes(lower, [{ op: "append", path: "/etc/app.conf", bytes: 8 }]));
  solution: |
    type Step = { op: "append" | "chmod" | "create" | "remove"; path: string; bytes?: number };

    // Konteyner yozish layer'ining hajmi (bayt).
    function upperBytes(lower: Record<string, number>, steps: Step[]): number {
      const upper = new Map<string, number>();
      for (const s of steps) {
        if (s.op === "create") {
          upper.set(s.path, s.bytes ?? 0);
        } else if (s.op === "remove") {
          upper.delete(s.path);
        } else {
          if (!upper.has(s.path)) upper.set(s.path, lower[s.path] ?? 0);
          if (s.op === "append") upper.set(s.path, upper.get(s.path)! + (s.bytes ?? 0));
        }
      }
      let total = 0;
      for (const v of upper.values()) total += v;
      return total;
    }

    const lower = { "/etc/app.conf": 4_000_000, "/data/seed.db": 50_000_000 };
    console.log(upperBytes(lower, [{ op: "append", path: "/etc/app.conf", bytes: 8 }]));
  solutionNotes: |
    - Upper'ni yo'l -> hajm xaritasi sifatida yuriting. Lower'dagi faylga `append` yoki `chmod` birinchi tegganda butun lower hajmi xaritaga tushadi, keyin `append` bayt qo'shadi.
    - `chmod` bayt qo'shmaydi, lekin copy-up qiladi: 4 MB fayl uchun 1 ta `chmod` upper'ni 4 MB ga oshiradi (metacopy yoqilmagan bo'lsa).
    - `remove` upper'dagi nusxani tashlaydi; lower'dagi faylni esa whiteout bilan yashiradi, lekin whiteout hajmi ahamiyatsiz va lower layer'ning disk hajmi kamaymaydi.
    - `create` mavjud upper faylni to'liq almashtiradi, copy-up kerak emas.
  checklist:
    - "Lower faylga birinchi tegishda butun hajm upper'ga ko'chadi"
    - "Ikkinchi append yana copy-up qilmaydi"
    - "chmod bayt qo'shmaydi, lekin copy-up qiladi"
    - "remove upper nusxani yo'qotadi"
---

## Muammo

`worker` navbatdan o'qib `/data/queue.db` ga yozadi. Image yangilandi: `docker rm -f worker`, keyin yangi `docker run`. Fayl yo'q, ma'lumot ketdi. Boshqa holat: server diskida `/var/lib/docker/volumes/` ostida tushunarsiz 64 belgili nomli yuzlab katalog, jami o'nlab gigabayt. Uchinchisi: dasturchi `-v $PWD:/app` bilan kodni mount qildi va konteyner `Cannot find module` bilan yiqildi, chunki image'dagi `node_modules` ko'rinmay qoldi. To'rtinchisi: konteyner yozishlari bilan host diskidagi `/var/lib/docker` ning hajmi tez o'smoqda, lekin `docker images` kichik.

Hammasi bitta savolga qaytadi: konteynerning ma'lumoti qayerda yashaydi va kim uni boshqaradi. 10-darsda overlayfs va yozish layer'i (copy-up, whiteout) ko'rildi. Bu darsda doimiy ma'lumot uchun uchta mexanizm: volume, bind mount va tmpfs. Linux kursining 72-darsida mount va bind mount, 71-darsda tmpfs bayon etilgan.

## Asosiy g'oya

### Yozish layer'i vaqtinchalik

Konteyner image'ning read-only layer'lari ustida bitta yozish layer'iga (overlayfs upperdir) ega. Konteyner nima yozsa shu yerga tushadi. U konteynerga bog'langan: `docker rm` bilan yo'qoladi, bitta konteynerdan boshqasiga o'tmaydi va overlayfs orqali ishlagani uchun katta faylni birinchi o'zgartirishda butun faylni nusxalaydi (copy-up). Intensiv yozuv (ma'lumotlar bazasi, katta log) uchun u mos emas ham sekin, ham vaqtinchalik.

### Uch turdagi mount

```mermaid
flowchart TB
    C["konteyner fayl tizimi"]
    C --> W["yozish layer'i (upperdir): konteyner bilan o'ladi"]
    C --> V["named volume: /var/lib/docker/volumes/NOM/_data"]
    C --> B["bind mount: host'dagi ixtiyoriy yo'l"]
    C --> T["tmpfs: faqat xotirada"]
```

| Tur | Qayerda | Kim boshqaradi | Qachon |
|---|---|---|---|
| named volume | `/var/lib/docker/volumes/<nom>/_data` | Docker | doimiy ma'lumot: ma'lumotlar bazasi, yuklangan fayllar |
| bind mount | host'dagi aniq yo'l | siz (host fayl tizimi) | dev'da kod, konfiguratsiya fayli, host bilan almashish |
| tmpfs | xotira | kernel | maxfiy yoki tez o'chadigan vaqtinchalik ma'lumot |

**Named volume** Docker tomonidan yaratiladi (`docker volume create` yoki birinchi `-v nom:/yo'l`), konteynerdan mustaqil yashaydi va bir nechta konteynerga ulanishi mumkin. Real o'lchovda ma'lumot `docker volume inspect` ko'rsatgan `/var/lib/docker/volumes/l16-data/_data` yo'lida host'da oddiy fayl sifatida turibdi. **Bind mount** host'dagi mavjud katalog yoki faylni konteynerga ulaydi: konteyner uni host'dagi haqiqiy UID, GID va rejimlari bilan ko'radi. **tmpfs** faqat xotirada yashaydi va konteyner to'xtaganda yo'qoladi.

### -v va --mount

Ikki sintaksis bor. `-v nom:/yo'l[:ro]` qisqa, `--mount type=volume|bind|tmpfs,source=...,target=...,readonly` aniq. Asosiy farq: `-v` mavjud bo'lmagan host yo'lini katalog sifatida yaratadi, `--mount type=bind` esa xato beradi. Hujjat ham yangi loyihalarda `--mount` ni tavsiya qiladi (aniqroq va xatoni ko'rsatadi).

### Mount nuqtasi va image kontenti

Mount qilingan yo'ldagi image kontenti mount ostida yashiriladi. **Named volume** bo'sh bo'lsa, ishlatilganda image'dagi o'sha yo'lning kontenti volume'ga nusxalanadi (birinchi to'ldirish); bo'sh bo'lmagan volume'ga nusxalanmaydi. **Bind mount** hech narsani nusxalamaydi: image kontenti shunchaki ko'rinmay qoladi. Shuning uchun `-v $PWD:/app` image'dagi `/app/node_modules` ni yashiradi.

### Image'dagi VOLUME

Dockerfile'dagi `VOLUME /yo'l` instruksiyasi image konfiguratsiyasiga yo'lni yozadi. Shu image'dan `-v` siz konteyner ishga tushirilsa, Docker o'sha yo'l uchun **anonim volume** yaratadi (64 belgili nom, `com.docker.volume.anonymous` yorlig'i). `postgres:18` image'ida `VOLUME` `/var/lib/postgresql`. Anonim volume konteyner o'chganda avtomatik o'chmaydi (`docker rm -v` yoki `docker run --rm` o'chiradi). Natijada har `docker run` yangi volume qoldirishi mumkin.

## Chuqurroq: huquqlar, readonly va hajm

**UID/GID.** Bind mount'da fayl egalari host'dagi raqamli UID/GID bilan ko'rinadi; konteynerdagi `node` foydalanuvchisi (UID 1000) host'dagi UID 1000 bilan bir xil. Katalog `root` ga tegishli bo'lsa va konteyner `-u 1000` bilan ishlasa, yozish mumkin emas. Aksincha, root konteyner yozgan fayl host'da `root` egaligida qoladi (user namespace remap'siz). Non-root image'larda (Node.js image'idagi `node` user, 22-dars) volume egaligi muammosi shu sababli keng tarqalgan.

**Readonly.** `:ro` yoki `readonly` mount'ni faqat o'qish qiladi (real chiqishda `mount` `ro` ni ko'rsatdi, yozishga urinish `Read-only file system` berdi). Konfiguratsiya va kod uchun `ro` ishlating. `--read-only` butun root fayl tizimini yopadi: ilova faqat tmpfs yoki volume'ga yoza oladi (117-darsda xavfsizlik nuqtai nazaridan).

**tmpfs.** `--tmpfs /run:size=8m,mode=1777` xotirada fayl tizimi yaratadi. `size` bo'lmasa u kernel default'iga (odatda xotira yarmi) qadar o'sishi mumkin va konteyner xotira limitiga hisoblanadi. tmpfs ma'lumotni diskka yozmaydi: maxfiy tokenlar yoki tez o'chadigan keshlar uchun mos.

**Hajm va izolyatsiya.** Yozish layer'ining hajmi `docker ps -s` da ko'rinadi (real o'lchovda 20 MB yozilgan konteyner `21MB` ko'rsatdi). Volume hajmini cheklash default `local` driver'da yo'q: u host diskining qolgan joyi bilan cheklanadi, disk to'lib ketishi hamma konteynerlarga ta'sir qiladi (Linux kursi, 75-dars). Kvota kerak bo'lsa fayl tizimi darajasida yoki orkestratorning storage class'i bilan.

**Volume driver'lar.** `local` default; tarmoq fayl tizimlari (NFS) `--opt` bilan yoki plugin driver'lar orqali ulanadi. Bu ham volume'ning "konteynerdan mustaqil" tabiatining natijasi: konteyner qayerda ishlamasin, ma'lumot driver orqali keladi.

## Misol: real mount'lar va overlayfs modeli

**Yozish layer'i yo'qoladi.** Konteyner 20 MB yozadi, `docker ps -s` hajmni ko'rsatadi. `docker rm` dan keyin yangi konteynerda fayl yo'q:

```bash
docker run --name l16-w alpine:3.22 sh -c 'echo hisobot > /data.txt; dd if=/dev/zero of=/big bs=1M count=20 2>/dev/null'
docker ps -a -s --filter name=l16-w --format 'table {{.Names}}\t{{.Size}}'
docker rm l16-w; docker run --rm alpine:3.22 ls /data.txt
```

```text
NAMES     SIZE
l16-w     21MB (virtual 30MB)
ls: /data.txt: No such file or directory
```

**Named volume saqlanadi.** Bir konteyner yozadi, u o'chadi (`--rm`), boshqasi o'qiydi. Ma'lumot host'da `/var/lib/docker/volumes/.../_data` ichida:

```bash
docker volume create l16-data
docker run --rm -v l16-data:/data alpine:3.22 sh -c 'echo "42 nuqta" > /data/gps.log'
docker run --rm -v l16-data:/data alpine:3.22 cat /data/gps.log
docker volume inspect l16-data -f '{{.Driver}} {{.Mountpoint}}'
cat /var/lib/docker/volumes/l16-data/_data/gps.log
```

```text
42 nuqta
local /var/lib/docker/volumes/l16-data/_data
42 nuqta
```

**Bind mount: readonly, yo'q yo'l va egalik.** Host'dagi `/tmp/l16/src` ni mount qilamiz:

```bash
docker run --rm -v /tmp/l16/src:/app:ro alpine:3.22 sh -c 'cat /app/version.txt; echo x > /app/new'
docker run --rm --mount type=bind,source=/tmp/l16/yoq,target=/x alpine:3.22 true
docker run --rm -v /tmp/l16/yoq2:/x alpine:3.22 true; ls -ld /tmp/l16/yoq2
docker run --rm -v /tmp/l16/src:/app -u 1000:1000 alpine:3.22 sh -c 'echo y > /app/out.txt'
docker run --rm -v /tmp/l16/src:/app alpine:3.22 sh -c 'echo z > /app/root.txt'; ls -ln /tmp/l16/src
```

```text
v1
sh: can't create /app/new: Read-only file system
docker: Error response from daemon: invalid mount config for type "bind": bind source path does not exist: /tmp/l16/yoq
drwxr-xr-x 2 root root 4096 Dec 16 03:16 /tmp/l16/yoq2
sh: can't create /app/out.txt: Permission denied
total 4
-rw-r--r-- 1 0 0 3 Dec 16 03:16 version.txt
-rw-r--r-- 1 0 0 2 Dec 16 03:16 root.txt
```

Beshta natija: `ro` yozishni to'sadi; `--mount` yo'q manbada xato beradi, `-v` esa katalogni `root` egaligida yaratadi (xato yashirinadi); `-u 1000` host'dagi root katalogga yozolmaydi; root konteyner yozgan `root.txt` host'da `0 0` bilan qoladi.

**tmpfs va readonly root.**

```bash
docker run --rm --tmpfs /run:size=8m alpine:3.22 sh -c 'mount | grep " /run "; dd if=/dev/zero of=/run/f bs=1M count=9 2>&1 | tail -1; df -h /run | tail -1'
docker run --rm --read-only --tmpfs /tmp alpine:3.22 sh -c 'echo a > /x 2>&1; echo b > /tmp/ok && echo tmp-ok'
```

```text
tmpfs on /run type tmpfs (rw,nosuid,nodev,noexec,relatime,size=8192k)
8388608 bytes (8.0MB) copied, 0.003168 seconds, 2.5GB/s
tmpfs                     8.0M      8.0M         0 100% /run
tmp-ok
sh: can't create /x: Read-only file system
```

9 MB yozishga urinishda 8 MB da to'xtadi. `--read-only` da `/x` ga yozib bo'lmadi, tmpfs `/tmp` ga esa bo'ladi.

**Image kontentini yashirish va birinchi to'ldirish.** Image'da `/seed/a.txt` bor va `VOLUME /seed` e'lon qilingan:

```bash
printf 'FROM alpine:3.22\nRUN mkdir /seed && echo bosh-ma-lumot > /seed/a.txt\nVOLUME /seed\n' > Dockerfile; docker build -q -t l16-img .
docker volume create l16-fresh
docker run --rm -v l16-fresh:/seed l16-img ls /seed
mkdir -p /tmp/l16/empty; docker run --rm -v /tmp/l16/empty:/seed l16-img sh -c 'ls /seed | wc -l'
docker run -d --name l16-anon l16-img sleep 60
docker inspect l16-anon -f '{{range .Mounts}}{{.Type}} {{.Name}} -> {{.Destination}}{{end}}'
docker rm -f l16-anon
docker volume inspect <o'sha 64 belgili nom> -f '{{.Labels}}'
docker image inspect postgres:18-alpine -f '{{.Config.Volumes}}'
```

```text
a.txt
0
volume <64hex> -> /seed
map[com.docker.volume.anonymous:]
map[/var/lib/postgresql:{}]
```

Bo'sh named volume image'dagi `a.txt` bilan to'ldirildi; bo'sh bind katalog esa image kontentini yashirdi (0 fayl). `-v` siz ishga tushgan konteyner uchun `/seed` ga anonim volume ulandi va `docker rm -f` dan keyin u qoldi (yorlig'i `com.docker.volume.anonymous`). `postgres:18-alpine` ham shunday volume e'lon qiladi: `/var/lib/postgresql`.

Endi overlayfs modeli. Image'da 4 MB `app.conf` bor. Unga 8 bayt qo'shsak upper 3.8 MiB ga oshadi: butun fayl ko'chadi (copy-up). Katta faylni o'chirsak whiteout paydo bo'ladi:

```ops run
const base = ops.oci.layer({ "/data/seed.db": { content: "db", size: 50_000_000 }, "/etc/app.conf": { content: "port=3000\n", size: 4_000_000 } });
const c = ops.overlay.container([base]);
c.append("/etc/app.conf", "debug=1\n");
console.log("append 8 bayt:", ops.bytesHuman(c.upperSize()), "upper'da; copy-up:", c.copyUps.length);
c.remove("/data/seed.db");
console.log("seed.db o'chirildi: upper =", ops.bytesHuman(c.upperSize()), "| ko'rinadimi:", c.read("/data/seed.db") !== undefined);
console.log(c.diff().join("\n"));
c.write("/data/new.db", "n", { size: 10_000_000 });
console.log("yangi fayl 10 MB:", ops.bytesHuman(c.upperSize()));
const l = c.commit();
console.log("commit layer yozuvlari:", ops.oci.untar(l.bytes).map((e: any) => (e.type === "whiteout" ? "wh " : "") + e.path).join(", "));
```

```text
append 8 bayt: 3.8Mi upper'da; copy-up: 1
seed.db o'chirildi: upper = 3.8Mi | ko'rinadimi: false
C /data
D /data/seed.db
C /etc
C /etc/app.conf
yangi fayl 10 MB: 13.4Mi
commit layer yozuvlari: /data, /data/new.db, wh /data/seed.db, /etc, /etc/app.conf
```

8 baytlik `append` 3.8 MiB upper hosil qildi. `seed.db` o'chirilgandan keyin fayl ko'rinmaydi, lekin 50 MB lower layer'da qolgan: `docker diff` faqat `D /data/seed.db` ni yozadi, disk hajmi esa image layer'larida o'zgarmaydi. `commit` layer'ida o'chirish `wh` (whiteout) sifatida ko'rinadi: o'chirilgan fayl keyingi layer'da ham joy egallaydi (9-10-darslar). Volume'da esa bunday copy-up yo'q: u host fayl tizimidagi oddiy fayl, `append` to'g'ridan-to'g'ri yoziladi.

### Mashq: yozish layer'i hajmi

Starter copy-up'ni hisobga olmaydi: faqat qo'shilgan baytlarni yig'adi.

```ops run
type Step = { op: "append" | "chmod" | "create" | "remove"; path: string; bytes?: number };

// Konteyner yozish layer'ining hajmi (bayt).
function upperBytes(lower: Record<string, number>, steps: Step[]): number {
  // TODO: lower'dagi faylga birinchi tegishda butun hajm upper'ga ko'chadi (copy-up)
  let total = 0;
  for (const s of steps) {
    if (s.op === "append" || s.op === "create") total += s.bytes ?? 0;
  }
  return total;
}

const lower = { "/etc/app.conf": 4_000_000, "/data/seed.db": 50_000_000 };
console.log(upperBytes(lower, [{ op: "append", path: "/etc/app.conf", bytes: 8 }]));
```

```ops test
const LOW = { "/etc/app.conf": 4_000_000, "/data/seed.db": 50_000_000, "/app/server.js": 20_000 };
check("8 bayt append 4 MB fayl'ni to'liq ko'chiradi", () => upperBytes(LOW, [{ op: "append", path: "/etc/app.conf", bytes: 8 }]) === 4_000_008);
check("ikkinchi append yana copy-up qilmaydi", () => upperBytes(LOW, [{ op: "append", path: "/app/server.js", bytes: 10 }, { op: "append", path: "/app/server.js", bytes: 10 }]) === 20_020);
check("chmod bayt qo'shmaydi, lekin copy-up qiladi", () => upperBytes(LOW, [{ op: "chmod", path: "/app/server.js" }]) === 20_000);
check("remove upper nusxani tashlaydi", () => upperBytes(LOW, [{ op: "append", path: "/data/seed.db", bytes: 1 }, { op: "remove", path: "/data/seed.db" }]) === 0);
check("create yangi fayl copy-up'siz", () => upperBytes(LOW, [{ op: "create", path: "/tmp/x", bytes: 500 }]) === 500);
check("ops.overlay.container bilan mos", () => {
  const steps: Step[] = [{ op: "append", path: "/etc/app.conf", bytes: 8 }, { op: "chmod", path: "/app/server.js" }, { op: "remove", path: "/data/seed.db" }, { op: "create", path: "/tmp/x", bytes: 500 }];
  const c = ops.overlay.container([ops.oci.layer(Object.fromEntries(Object.entries(LOW).map(([p, s]) => [p, { content: "x", size: s }])))]);
  c.append("/etc/app.conf", "12345678"); c.chmod("/app/server.js", 0o755); c.remove("/data/seed.db"); c.write("/tmp/x", "y", { size: 500 });
  return upperBytes(LOW, steps) === c.upperSize();
});
```

## Qachon qo'llamaslik kerak

- **Ma'lumotlar bazasini yozish layer'ida saqlamang.** U konteyner bilan o'ladi va overlayfs copy-up katta fayllarda sekin. PostgreSQL uchun named volume (yoki orkestratorda PersistentVolume, 68-dars).
- **Production'da bind mount'ga ko'p tayanmang.** U host yo'liga bog'liq (boshqa node'da yo'q), huquqlar host bilan chambarchas bog'liq va kodni `ro` mount qilgan taqdirda ham image'ning reproducibility'sini buzadi. Dev uchun qulay, production uchun emas.
- **Volume zaxira nusxa emas.** U faqat konteyner o'chganda saqlaydi. Disk buzilsa yoki volume o'chirilsa (`docker volume rm`, `docker compose down -v`) hammasi ketadi. Backup'ni alohida rejalang.
- **Anonim volume'larni nazoratsiz qoldirmang.** `VOLUME` e'lon qilingan image'larni `-v` siz ishga tushirmang yoki `--rm` / `rm -v` ishlating. `docker volume ls -f dangling=true` yo'qolgan volume'larni ko'rsatadi; ularni o'chirishdan oldin tarkibini tekshiring: `docker volume prune` default'da ishlatilmayotgan anonim volume'larni o'chiradi (`--all` bilan named'larni ham).
- **tmpfs'ni katta ma'lumot uchun ishlatmang.** U xotirani yeydi va konteyner xotira limitiga hisoblanadi; `size` ni doim bering.

## Production'da

- Konteyner nima mount qilganini ko'ring: `docker inspect -f '{{json .Mounts}}' <konteyner>` (tur, manba, maqsad, `RW`).
- Diskni kuzating: `docker system df -v` (image, konteyner yozish layer'i, volume hajmi), `df -h /var/lib/docker`. Konteyner yozish layer'i o'sayotgan bo'lsa (`docker ps -s`), ilova nimanidir konteyner ichida yozayotganini bildiradi: log, vaqtinchalik fayl, kesh. Uni volume'ga, tmpfs'ga yoki stdout'ga o'tkazing.
- Anonim volume'lar: `docker volume ls -f dangling=true`; hajmini tekshiring, kerak bo'lmasa `docker volume rm <nom>`. Keng `prune` ishlatishdan oldin ehtiyot bo'ling.
- Non-root image uchun volume egaligi: image'da `chown` yoki Compose/Kubernetes'da `user` va `fsGroup`; bind mount'da host katalogi egasini konteyner UID'iga moslang.
- `--read-only` va tmpfs bilan kerakli yo'llarni (`/tmp`, `/run`) yozuvchan qiling: bu Node.js servislari uchun amaliy xavfsizlik qatlami (117-dars).

Tozalash (bu dars uchun): `docker rm -f l16-anon l16-w`, `docker volume rm l16-data l16-fresh` va anonim volume, `docker rmi l16-img`, `rm -rf /tmp/l16`.

## Xulosa

- Konteynerning yozish layer'i vaqtinchalik: `docker rm` bilan yo'qoladi va katta fayllarda copy-up xarajati bor. Doimiy ma'lumot uchun volume.
- Named volume Docker boshqaradi va konteynerdan mustaqil yashaydi; bind mount host yo'lini aynan UID/GID bilan ulaydi; tmpfs xotirada yashaydi va `size` bilan cheklanadi.
- `-v` yo'q host yo'lini jimgina yaratadi, `--mount type=bind` esa xato beradi: yangi konfiguratsiyalarda `--mount` aniqroq.
- Mount nuqtasidagi image kontenti yashiriladi; bo'sh named volume birinchi ishlatishda image kontenti bilan to'ldiriladi, bind mount to'ldirilmaydi.
- Image'dagi `VOLUME` `-v` siz anonim volume yaratadi va `rm -f` uni qoldiradi: diskdagi "yo'qolgan" gigabaytlarning keng tarqalgan sababi.
