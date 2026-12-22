---
n: 94
slug: user-ns
title: "User namespace va rootless konteyner"
summary: "User namespace UID va GID'larni xaritalaydi: konteyner ichidagi root hostda oddiy foydalanuvchi bo'lib qoladi. Dars uid_map/gid_map formatini, bir marta yozish qoidalarini, namespace egaligi bilan capability'larning qamrovini (ichkarida CAP_SYS_ADMIN bor, lekin hostning resurslariga ta'sir yo'q) va unmapped ID'larning 65534 (overflow) ko'rinishini real tizimda ko'rsatadi: nobody foydalanuvchi unshare --user bilan ichkarida root bo'ladi, lekin hostname'ni faqat o'z UTS namespace'ida o'zgartira oladi. Laboratoriyada rootless konteynerdagi subuid xaritasi va capability qamrovi modellanadi."
duration: 55
sources:
  - id: man-user-namespaces
    note: "uid_map formati va bir marta yozish, 340 qator chegarasi, unprivileged yozish qoidalari, setgroups deny, capability qamrovi, mount qilish mumkin fayl tizimlari, overflowuid"
  - id: man-capabilities
    note: "CAP_SETUID, CAP_SYS_ADMIN va namespace ichidagi capability'lar"
  - id: man-credentials
    note: "Real va effective UID/GID, jarayon credential'lari"
quiz:
  - q: "Rootless Podman'da konteyner ichidagi `root` (UID 0) bind mount qilingan katalogda fayl yaratdi. Hostda bu faylning egasi kim?"
    options:
      - "Hostdagi haqiqiy root (UID 0), chunki faylni ichkaridagi root yaratgan"
      - "`nobody` (65534), chunki bind mount'da konteyner UID'lari xaritalanmaydi"
      - "Konteynerni ishga tushirgan user (masalan, UID 1000): 0 aynan shunga map qilingan"
      - "`/etc/subuid` oralig'idan har bir konteyner uchun tasodifiy tanlab olinadigan UID"
    answer: 2
    explain: "uid_map birinchi qatori odatda `0 <foydalanuvchi UID> 1`: ichkaridagi 0 hostdagi shu foydalanuvchiga to'g'ri keladi. Kernel fayl yaratganda ichkaridagi UID'ni hostning initial namespace'iga aylantirib yozadi, shuning uchun fayl egasi UID 1000 bo'ladi. Haqiqiy root (0) esa umuman ishtirok etmaydi. Bu rootless konteynerning asosiy foydasi."
  - q: "`setpriv --reuid=65534 unshare --user --map-root-user bash` ichida `id` `uid=0(root)` beradi va `CapEff` to'liq. Lekin `hostname yangi` `you must be root to change the host name` bilan tugaydi. Sabab?"
    options:
      - "UTS namespace host user namespace'iga tegishli, capability unga yetmaydi"
      - "Bash ichida `hostname` buyrug'i ishlamaydi, uni alohida jarayonda chaqirish kerak"
      - "`--map-root-user` capability bermaydi, `CapEff` faqat ko'rsatish uchun to'ladi"
      - "Kernel `sethostname` ni har qanday user namespace ichida butunlay taqiqlab qo'yadi"
    answer: 0
    explain: "Capability har doim ma'lum user namespace'ga nisbatan tekshiriladi. UTS namespace hali hostniki bo'lgani uchun uni boshqaruvchi user namespace boshqa: ichkaridagi CAP_SYS_ADMIN unga yetmaydi. `--uts` qo'shilsa, yangi UTS namespace yangi user namespace'ga tegishli bo'ladi va `hostname` ishlaydi. Capability'lar to'liq edi, qamrovi cheklangan."
  - q: "Konteynerda `ls -l /etc/hostname` fayl egasini `nobody nogroup` (65534) deb ko'rsatdi, lekin hostda egasi `root`. Bu nimani bildiradi?"
    options:
      - "Fayl metadata'si buzilgan, inode'da egasi noto'g'ri yozilib qolgan"
      - "Konteyner image'i bu faylni build paytida `nobody` nomidan yaratgan"
      - "Docker konteyner start'ida fayl egaligini diskda `nobody` ga qayta yozgan"
      - "Hostdagi UID 0 uid_map'da yo'q, shu sababli u 65534 deb ko'rsatiladi"
    answer: 3
    explain: "Fayl egasi hostning initial namespace'ida UID 0. Konteyner user namespace'ida 0 ga xarita yo'q (ichkaridagi 0 hostdagi 1000 ga bog'langan), shuning uchun `stat` natijasi `overflowuid` ga (default 65534) aylanadi. Faylga o'zgartirish ham mumkin emas: egalik ham, `chown` ham ruxsat bermaydi."
  - q: "`/proc/<pid>/uid_map` ga ikkinchi marta yozishga urindingiz va `EPERM` oldingiz. Mapping'ni qayta o'zgartirish yo'li?"
    options:
      - "Fayl faqat o'qish uchun ochiq: `chmod u+w` qilinsa, xaritani qayta yozsa bo'ladi"
      - "Iloji yo'q: xarita bir marta yoziladi, buning uchun yangi user namespace kerak"
      - "`echo 0 > /proc/<pid>/uid_map` bilan eski xaritani tozalab, keyin qayta yoziladi"
      - "Namespace ichidagi barcha jarayonlar to'xtatilgach, xaritani qayta yozsa bo'ladi"
    answer: 1
    explain: "uid_map va gid_map har user namespace uchun faqat bir marta yoziladi (bir yozuvda ko'pi bilan 340 qator, Linux 4.15 dan). Qayta yozish `EPERM` beradi. Boshqa xarita kerak bo'lsa, yangi user namespace yaratiladi. Shuning uchun runtime xaritani namespace yaratilgandan keyin, birinchi jarayon ishga tushguncha yozadi."
  - q: "Oddiy foydalanuvchi `unshare --user` bilan namespace yaratdi va `/proc/<pid>/uid_map` ga o'zi `0 1000 65536` yozishga urindi: `EPERM`. Nega, va rootless konteyner runtime'lari buni qanday hal qiladi?"
    options:
      - "Qator formati xato, `1000 0 65536` yozilsa, runtime ham o'zi shunday yozadi"
      - "Xarita faylini faqat root yozadi, shuning uchun rootless runtime `sudo` so'raydi"
      - "O'zi faqat o'z UID'ini yozadi, oraliqni setuid `newuidmap` yozadi"
      - "Kernel `/etc/subuid` ni o'zi o'qiydi, runtime xaritani umuman yozishi shart emas"
    answer: 2
    explain: "Imtiyozsiz yozuvchi faqat o'z effective UID'ini bitta qatorda xaritalay oladi. 65536 ta UID'ni xaritalash `CAP_SETUID` talab qiladi, shuning uchun `newuidmap` va `newgidmap` setuid yordamchilari `/etc/subuid` va `/etc/subgid` dagi ruxsat etilgan oraliqni tekshirib, xaritani yozadi."
  - q: "Xavfsizlik jamoasi 'Ichkaridagi UID 0 xavfsiz, chunki u hostda root emas' deydi. Rootless konteynerni baribir ishonchsiz kod uchun yetarli himoya deb hisoblash noto'g'ri bo'lishining asosiy sababi?"
    options:
      - "Ichki capability'lar ko'p kernel kodini ochib, hujum yuzasini oshiradi"
      - "User namespace syscall'larni sekinlashtirib, hujumni aniqlashni qiyinlashtiradi"
      - "Ichkaridagi UID 0 hostda baribir UID 0 bo'lib yozadi, xarita faqat ko'rinishda"
      - "User namespace seccomp va MAC siyosatlarini ichkarida avtomatik o'chirib qo'yadi"
    answer: 0
    explain: "User namespace root'ni cheklaydi, lekin ichkarida CAP_SYS_ADMIN va boshqalarni beradi, shu bilan kernel'ning ilgari faqat root ochiq bo'lgan qismlari (mount, tarmoq stack'i, namespace mexanizmi) imtiyozsiz foydalanuvchi uchun yetib boriladigan bo'ladi. Ularning har birida zaiflik topilgan va ba'zi tizimlar shuning uchun `user.max_user_namespaces=0` qo'yadi. Himoya qatlamli bo'lishi kerak: seccomp, MAC, kam capability."
task:
  title: "UID xaritasi: ichkaridan hostga va teskari"
  prompt: |
    `mapId(table, dir, id)` funksiyasini yozing. `table` - `/proc/<pid>/uid_map` formatidagi matn: har qatorda `ichkari host uzunlik` (uch son). `dir` - `"toHost"` (namespace ichidagi ID'ni hostdagisiga aylantirish) yoki `"toNs"` (hostdagi ID'ni namespace ichidagiga). Natija son. ID birorta oraliqqa tushmasa, kernel kabi overflow qiymati `65534` qaytarilsin.

    Oraliq `[boshlanish, boshlanish + uzunlik)`: oxirgi ID kirmaydi. Bo'sh qatorlar va ortiqcha bo'shliqlar e'tiborga olinmaydi. Natija tekshiruvi: starter'dagi jadval (rootless xarita) uchun ichkaridagi 0 hostdagi 1000 ga, 1 esa 100000 ga o'tadi.
  lang: ts
  starter: |
    const OVERFLOW = 65534;

    function mapId(table: string, dir: "toHost" | "toNs", id: number): number {
      const rows = table.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => l.split(/\s+/).map(Number));
      // TODO: har qator [ichkari, host, uzunlik]; dir ga qarab mos ustunni solishtiring.
      return OVERFLOW;
    }

    const rootless = `
             0       1000          1
             1     100000      65536`;
    console.log([0, 1, 33, 65536, 70000].map((u) => `${u} -> ${mapId(rootless, "toHost", u)}`).join("\n"));
  solution: |
    const OVERFLOW = 65534;

    function mapId(table: string, dir: "toHost" | "toNs", id: number): number {
      const rows = table.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => l.split(/\s+/).map(Number));
      for (const [inside, host, count] of rows) {
        const from = dir === "toHost" ? inside : host;
        const to = dir === "toHost" ? host : inside;
        if (id >= from && id < from + count) return to + (id - from);
      }
      return OVERFLOW;
    }

    const rootless = `
             0       1000          1
             1     100000      65536`;
    console.log([0, 1, 33, 65536, 70000].map((u) => `${u} -> ${mapId(rootless, "toHost", u)}`).join("\n"));
  solutionNotes: |
    - Har qator ikki oraliqni bog'laydi: `[ichkari, ichkari + n)` va `[host, host + n)`. Yo'nalishga qarab bir tomon manba, ikkinchisi maqsad bo'ladi, farq (`id - from`) o'zgarmaydi.
    - Oraliq oxiri kirmaydi: `id < from + count`. Chegara xatosi (`<=`) eng ko'p uchraydigan xato; 65536 uzunlikdagi oraliqda oxirgi to'g'ri ID `from + 65535`.
    - Hech qaysi oraliqqa tushmasa `65534` (overflowuid): kernel xaritalanmagan ID'ni `stat` va `getuid` da shunday ko'rsatadi.
    - Xarita ikki yo'nalishda teskari: `toHost` va `toNs` bir-birini bekor qiladi (faqat xaritalangan ID'lar uchun).
  checklist:
    - "Matn qatorlari uch songa ajratiladi, bo'sh qatorlar tashlanadi"
    - "Oraliq oxiri kirmaydi (`id < boshlanish + uzunlik`)"
    - "Yo'nalishga qarab ustunlar almashadi"
    - "Xaritalanmagan ID uchun 65534 qaytadi"
---

## Muammo

Jamoangiz CI runner'i `docker run -v $PWD:/app builder npm ci` ishga tushiradi. Konteyner ichida jarayon `root`. Build tugagach repoda `node_modules` va `dist` kataloglari paydo bo'ladi, lekin ularning egasi hostdagi root, CI foydalanuvchisi esa `rm -rf dist` qilganda `Permission denied` oladi. Boshqa holat: xavfsizlik auditi "konteynerdagi root hostdagi root bilan bir xil" deb topilma yozadi, chunki konteyner escape zaiflikda hujumchi to'g'ridan-to'g'ri host root'iga aylanadi.

Yechim: konteyner root'i hostda root bo'lmasligi kerak. Bu **user namespace** vazifasi. U UID va GID'larni xaritalaydi: konteyner ichidagi `0` hostdagi masalan `1000` (oddiy foydalanuvchi) ga to'g'ri keladi. Hamma narsa shu bitta g'oyaga tayanadi: ichkarida jarayon "root" va to'liq capability'larga ega, lekin kernel har tekshiruvda uni hostdagi imtiyozsiz foydalanuvchi sifatida qaraydi. Rootless Docker, Podman va CI runner'lar shu bilan ishlaydi.

## Asosiy g'oya

### Xarita: uid_map va gid_map

Har user namespace'da `/proc/<pid>/uid_map` va `gid_map` fayllari bor, har qator uch songa bo'linadi: `ichkarida_boshlanish tashqarida_boshlanish uzunlik`. Qator ikki oraliqni birma-bir bog'laydi. Yangi namespace'da fayl bo'sh: xarita yozilmaguncha hamma UID xaritalanmagan. Masalan rootless konteynerda odatdagi xarita:

| ichkarida | hostda | uzunlik | ma'nosi |
|---|---|---|---|
| 0 | 1000 | 1 | konteyner root'i = konteynerni ishga tushirgan foydalanuvchi |
| 1 | 100000 | 65536 | qolgan UID'lar `/etc/subuid` dagi oraliq |

Jarayon `getuid()` va `stat` chaqirganda kernel UID'ni jarayonning namespace'i bo'yicha qaytaradi, fayl tizimiga murojaatda esa UID'ni hostning initial namespace'iga aylantiradi (ruxsat tekshiruvi va fayl yaratishda egalik uchun). Xaritalanmagan UID kernel'da `overflowuid` (`/proc/sys/kernel/overflowuid`, default 65534) bo'lib ko'rinadi: `nobody`.

### Capability va resurs egaligi

Yangi user namespace'ni yaratgan jarayon unda to'liq capability to'plamiga ega bo'ladi. Lekin capability har doim aniq user namespace'ga nisbatan tekshiriladi. Qoida (`user_namespaces(7)`):

- Namespace ichidagi capability faqat shu namespace boshqaradigan resurslar uchun amal qiladi.
- Boshqa turdagi namespace yaratilganda, uni yaratgan jarayonning user namespace'i uning **egasi** bo'ladi. Privilegiyali amal egasi user namespace'dagi capability'ni talab qiladi.
- Capability ota namespace'ga o'tmaydi, lekin bolalarga o'tadi: ajdod namespace'dagi capability descendant namespace'larda ham amal qiladi.
- Ota namespace'dagi, namespace'ni yaratgan effective UID'ga ega jarayon unda ham hamma capability'ga ega.

Shu sababli `CLONE_NEWUSER` boshqa `CLONE_NEW*` flag'lar bilan birga berilsa, kernel user namespace'ni birinchi yaratadi va imtiyozsiz chaqiruvchi qolganlarini yarata oladi. Tekshiruv tartibi 92-darsdagi `unshare --user --net` misolini tushuntiradi.

```mermaid
flowchart TB
    I["initial user ns (host root)"]
    A["user ns A: rootless konteyner (0 -> 1000)"]
    B["user ns B: ichma-ich (0 -> 100000)"]
    I -->|"yaratdi"| A
    A -->|"yaratdi"| B
    U1["UTS ns (hostniki)"] -. "egasi" .-> I
    U2["UTS ns (konteynerniki)"] -. "egasi" .-> A
    N["net ns (ichma-ich)"] -. "egasi" .-> B
```

Mount nuqtalari bilan ham shunday: user namespace ichida bind mount va ro'yxatdagi fayl tizimlari (`proc`, `sysfs`, `tmpfs`, `devpts`, `ramfs`, `mqueue`, `bpf`, Linux 5.11 dan `overlayfs`) mount qilinadi, lekin blok qurilmali fayl tizimi (ext4) uchun initial user namespace'da `CAP_SYS_ADMIN` kerak.

## Chuqurroq: yozish qoidalari va chegaralar

**Xaritani yozish.** `uid_map` ga har namespace uchun faqat bir marta yoziladi (qayta yozish `EPERM`); bitta yozuvda ko'pi bilan 340 qator (Linux 4.15 dan; oldin 5), qatorlar bir-biri bilan kesishmaydi. Yozuvchi namespace ichidagi jarayon yoki uning ota namespace'idagi jarayon bo'lishi mumkin. Imtiyozli yozuvchi (ota namespace'da `CAP_SETUID`) istalgan xaritani yozadi. Imtiyozsiz yozuvchi uchun qoidalar qat'iy: bitta qator, faqat o'z effective UID'ini xaritalaydi va namespace yaratgan UID bilan bir xil bo'lishi kerak. `gid_map` uchun oldin `/proc/<pid>/setgroups` ga `deny` yozish shart: aks holda imtiyozsiz foydalanuvchi `setgroups` bilan guruhlardan chiqib, faylga erisha oladi.

**Subuid va yordamchilar.** Rootless konteyner 65536 ta UID kerak qiladi (konteynerda `www-data`, `postgres` kabi UID'lar). Imtiyozsiz foydalanuvchi bu oraliqni yozolmaydi, shuning uchun `newuidmap` va `newgidmap` setuid yordamchilari ishlatiladi: ular `/etc/subuid` va `/etc/subgid` da foydalanuvchiga berilgan oraliqni tekshirib, ota namespace'dan xaritani yozadi. Bu fayllarning tuzilishi `foydalanuvchi:boshlanish:uzunlik`.

**Nima ishlamaydi.** User namespace ichidagi "root" haqiqiy root emas: hostdagi `/etc` fayllariga yoza olmaydi, hostga tegishli qurilma yarata olmaydi (`mknod` `EPERM`), initial namespace'dagi fayl egaligini o'zgartira olmaydi (`chown` `EPERM`), vaqtni o'zgartira olmaydi (`CAP_SYS_TIME` initial namespace'da). Yo'qolgan imkoniyatlar rootless'da amaliy cheklov beradi: 1024 dan past portga bind qilish (`net.ipv4.ip_unprivileged_port_start` ni sozlash kerak), `ping` uchun ICMP sozlamalari, cgroup resurs cheklovi (cgroup delegation kerak, 95-dars).

**Hujum yuzasi.** User namespace imtiyozsiz foydalanuvchiga ilgari faqat root ochiq bo'lgan kernel kodini (mount, tarmoq stack'i va netfilter, namespace mexanizmi) ochadi. Shu sababli ko'plab kernel zaifliklari "unprivileged user namespace bilan exploit qilinadi" shaklida bo'lgan. `/proc/sys/user/max_user_namespaces` ni `0` ga qo'yish yoki distributiv sozlamalari bu imkoniyatni o'chiradi. Ba'zi eski distributiv kernel'lari maxsus sysctl bilan boshqargan; bu mashinada bunday fayl yo'q, limit esa 64259.

## Misol: nobody ichkarida root, lekin hostni boshqara olmaydi

Barcha tajribalar `nobody` (UID 65534) foydalanuvchi nomidan: `setpriv --reuid=65534 --regid=65534 --clear-groups` bilan. Avval imtiyozsiz foydalanuvchining o'zi namespace yarata olmasligini, keyin `--user` bilan ichkarida root bo'lishini ko'ramiz:

```bash
P="setpriv --reuid=65534 --regid=65534 --clear-groups"
$P unshare --uts hostname x
$P unshare --user --map-root-user bash -c 'id; cat /proc/self/uid_map; grep CapEff /proc/self/status; hostname l94-x'
```

```text
unshare: unshare failed: Operation not permitted
uid=0(root) gid=0(root) groups=0(root)
         0      65534          1
CapEff:	000001ffffffffff
hostname: you must be root to change the host name
```

Birinchi buyruq `EPERM`: `--uts` yolg'iz `CAP_SYS_ADMIN` talab qiladi. Ikkinchisi `--user` bilan boshlanadi va ichkarida `uid=0`, xarita `0 65534 1` (ichkaridagi 0 = hostdagi `nobody`), `CapEff` esa 41 bit to'liq (kernel'dagi hamma capability). Shunga qaramay `hostname` `you must be root` deydi: UTS namespace hali hostniki, uni user namespace A emas, initial namespace boshqaradi. `--uts` ni qo'shsak:

```bash
$P unshare --user --map-root-user --uts bash -c 'hostname l94-x && hostname; mount -t tmpfs none /mnt'
$P unshare --user --map-root-user --mount bash -c 'mkdir -p /tmp/l94m; mount -t tmpfs none /tmp/l94m && findmnt -n -o TARGET,FSTYPE /tmp/l94m'
```

```text
l94-x
mount: /mnt: permission denied.
/tmp/l94m tmpfs
```

`--uts` bilan hostname ishlaydi (yangi UTS namespace A ga tegishli), lekin `mount` yana rad etildi: mount namespace hostniki. `--mount` qo'shilganda tmpfs mount bo'ladi: har resurs uchun uning egasi namespace'ida capability kerak. Endi fayl egaligi tarjimasi. Root sifatida `unshare --user sleep 30` ning xaritasini tashqaridan yozamiz (`0 100000 65536`) va 100005 egalik faylni namespace ichidan ko'ramiz:

```bash
echo "0 100000 65536" > /proc/$PID/uid_map
chown 100005:100005 /tmp/l94f
nsenter -U -t $PID --preserve-credentials bash -c 'stat -c "ns ichida egasi: %u" /tmp/l94f; stat -c "/etc/hostname egasi: %u" /etc/hostname'
```

```text
         0     100000      65536
ns ichida egasi: 5
/etc/hostname egasi: 65534
```

Hostdagi 100005 namespace ichida `5` bo'lib ko'rinadi (100005 - 100000), hostdagi root'ga tegishli `/etc/hostname` esa xaritada yo'qligi uchun `65534`. Bu ikki natijani laboratoriyada modellaymiz: xarita jadvali asosida UID'larni tarjima qilamiz va ruxsat qamrovini hisoblaymiz.

```os run
// rootless: 0 -> 1000 (1 ta), 1..65536 -> 100000.. (subuid)
const table = [
  { inside: 0, host: 1000, count: 1 },
  { inside: 1, host: 100000, count: 65536 },
];
const OVERFLOW = 65534;
const toHost = (id: number) => {
  for (const r of table) if (id >= r.inside && id < r.inside + r.count) return r.host + (id - r.inside);
  return OVERFLOW;
};
const toNs = (id: number) => {
  for (const r of table) if (id >= r.host && id < r.host + r.count) return r.inside + (id - r.host);
  return OVERFLOW;
};
os.table([0, 1, 33, 65536, 65537, 70000].map((u) => ({ "ichkarida UID": u, "hostda UID": toHost(u), "teskari": toNs(toHost(u)) })));
console.log("hostdagi fayl egalari ichkaridan qanday ko'rinadi:");
os.table([{ fayl: "/etc/hostname", host: 0 }, { fayl: "~/repo/dist (foydalanuvchi)", host: 1000 }, { fayl: "konteyner fayli (www-data)", host: 100032 }, { fayl: "boshqa foydalanuvchi", host: 1001 }]
  .map((f) => ({ fayl: f.fayl, "host UID": f.host, "ichkarida": toNs(f.host) === OVERFLOW ? "65534 (nobody)" : toNs(f.host) })));
```

```text
 ichkarida UID | hostda UID | teskari
---------------+------------+---------
 0             | 1000       | 0
 1             | 100000     | 1
 33            | 100032     | 33
 65536         | 165535     | 65536
 65537         | 65534      | 65534
 70000         | 65534      | 65534
hostdagi fayl egalari ichkaridan qanday ko'rinadi:
 fayl                        | host UID | ichkarida
-----------------------------+----------+----------------
 /etc/hostname               | 0        | 65534 (nobody)
 ~/repo/dist (foydalanuvchi) | 1000     | 0
 konteyner fayli (www-data)  | 100032   | 33
 boshqa foydalanuvchi        | 1001     | 65534 (nobody)
```

Birinchi jadval: `0 -> 1000`, `1 -> 100000`, `33 -> 100032` (`www-data`). `65536` oraliqning oxirgisi (`1 + 65535`), keyingisi (`65537`) va `70000` xaritalanmagan: ichkaridan bunday UID'ga o'tib bo'lmaydi (kernel `setuid` `EINVAL` beradi, bu yerda `65534` bilan belgilangan). Ikkinchi jadval: `~/repo/dist` hostda 1000 egalik bo'lgani uchun ichkarida `0`, ya'ni konteyner root'i bu fayllarga yoza oladi va hostda ular foydalanuvchining o'zida qoladi: Muammo bo'limidagi `rm` xatosi yo'q. Hostdagi root fayllari (`/etc/hostname`) ichkarida `nobody`.

Endi capability qamrovini modellaymiz: user namespace daraxti va resurs egasi. Qoida: jarayon resursni boshqaradi, agar u egasi namespace'ning o'zida yoki uning ajdodida capability'ga ega bo'lsa.

```os run
type UserNs = { nom: string; parent?: UserNs; owner: number };
const init: UserNs = { nom: "init", owner: 0 };
const A: UserNs = { nom: "A (rootless)", parent: init, owner: 1000 };
const B: UserNs = { nom: "B (ichma-ich)", parent: A, owner: 0 };
const isAncestorOrSelf = (a: UserNs, b: UserNs) => { for (let n: UserNs | undefined = b; n; n = n.parent) if (n === a) return true; return false; };

// has: jarayon capability'ga ega bo'lgan namespace (member), eUid - host UID'si (yaratuvchi tekshiruvi uchun)
function canAdmin(procNs: UserNs, procHostUid: number, resourceOwner: UserNs, hasCapInOwnNs: boolean) {
  if (hasCapInOwnNs && isAncestorOrSelf(procNs, resourceOwner)) return true;       // o'z namespace'i yoki bolalari
  // ota namespace'da turib, namespace egasining UID'iga teng jarayon ham hamma capability'ga ega
  for (let n: UserNs | undefined = resourceOwner; n; n = n.parent) if (n.parent === procNs && n.owner === procHostUid) return true;
  return false;
}
const resurslar: [string, UserNs][] = [["host UTS (hostname)", init], ["konteyner UTS", A], ["ichma-ich net", B]];
const jarayonlar: [string, UserNs, number, boolean][] = [
  ["host root", init, 0, true],
  ["foydalanuvchi 1000 (user ns'dan tashqarida)", init, 1000, false],
  ["konteyner root (A)", A, 1000, true],
  ["ichma-ich root (B)", B, 1000, true],
];
os.table(jarayonlar.map(([nom, ns, uid, cap]) => {
  const row: Record<string, string> = { jarayon: nom };
  for (const [r, owner] of resurslar) row[r] = canAdmin(ns, uid, owner, cap) ? "ha" : "yo'q";
  return row;
}));
```

```text
 jarayon                                     | host UTS (hostname) | konteyner UTS | ichma-ich net
---------------------------------------------+---------------------+---------------+---------------
 host root                                   | ha                  | ha            | ha
 foydalanuvchi 1000 (user ns'dan tashqarida) | yo'q                | ha            | ha
 konteyner root (A)                          | yo'q                | ha            | ha
 ichma-ich root (B)                          | yo'q                | yo'q          | ha
```

Qatorlar o'qiladi: host root hamma narsani boshqaradi. Foydalanuvchi 1000 (capability'siz) faqat o'zi yaratgan namespace'lar egasi sifatida (ota namespace'da turib) A va B dagi resurslarga ega: "egasi UID'iga teng jarayon hamma capability'ga ega" qoidasi shu. Konteyner root'i (A) o'zining UTS'i va ichma-ich net'ni boshqaradi, hostnikini emas. Ichma-ich root (B) esa faqat B ga tegishli resursni boshqaradi, A ning UTS'iga tegmaydi. Model soddalashtirilgan (`CAP_SETUID` kabi alohida capability'lar ajratilmagan), lekin qamrov qoidasini aniq ko'rsatadi.

### Mashq: UID xaritasi tarjimasi

Yuqoridagi `toHost` va `toNs` ni umumiy funksiyaga aylantiring: xarita matnini `uid_map` formatida oladi.

```os run
const OVERFLOW = 65534;

function mapId(table: string, dir: "toHost" | "toNs", id: number): number {
  const rows = table.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => l.split(/\s+/).map(Number));
  // TODO: har qator [ichkari, host, uzunlik]; dir ga qarab mos ustunni solishtiring.
  return OVERFLOW;
}

const rootless = `
         0       1000          1
         1     100000      65536`;
console.log([0, 1, 33, 65536, 70000].map((u) => `${u} -> ${mapId(rootless, "toHost", u)}`).join("\n"));
```

```os test
const m2 = "0 5000 100\n  500   9000 10";
check("rootless: ichkaridagi 0 hostda 1000", () => mapId(rootless, "toHost", 0) === 1000);
check("33 -> 100032 (subuid oralig'i)", () => mapId(rootless, "toHost", 33) === 100032);
check("oraliq oxiri kirmaydi: 65536 oxirgi, 65537 xaritalanmagan", () => mapId(rootless, "toHost", 65536) === 165535 && mapId(rootless, "toHost", 65537) === 65534);
check("teskari yo'nalish: host 100005 -> ichkarida 6", () => mapId(rootless, "toNs", 100005) === 6 && mapId(rootless, "toNs", 1000) === 0);
check("boshqa jadval: 0 5000 100 va 500 9000 10", () => mapId(m2, "toHost", 99) === 5099 && mapId(m2, "toHost", 100) === 65534 && mapId(m2, "toHost", 505) === 9005);
check("xaritalanmagan host UID 65534 ga aylanadi", () => mapId(rootless, "toNs", 0) === 65534);
```

## Qachon qo'llamaslik kerak

User namespace ishonchsiz kod uchun yagona himoya emas. Ichkarida to'liq capability to'plami bor va kernel'ning imtiyozsiz yetib bo'lmaydigan qismlari ochiladi; 90-darsdagi seccomp, 89-darsdagi MAC va capability'larni kamaytirish bilan birga ishlating. Ayrim muhitlar (qattiq multi-tenant host'lar) unprivileged user namespace'ni umuman o'chiradi (`user.max_user_namespaces=0`): u holda rootless konteynerlar ishlamaydi va alohida virtualizatsiya (100-dars) yoki daemon rejimi qoladi.

Rootless'ning amaliy narxi: kernel overlayfs faqat Linux 5.11 dan user namespace ichida mount qilinadi (eski kernel'larda `fuse-overlayfs` ishlatiladi va u sekinroq), tarmoq userspace stack orqali (`slirp4netns` yoki `pasta`) o'tadi va xom bridge'dan sekinroq, 1024 dan past portlar, cgroup chegaralari va `ping` qo'shimcha sozlama talab qiladi. Katta hajmli I/O yoki yuqori tarmoq tezligi kerak bo'lsa, rootful rejim va boshqa himoya qatlamlari mantiqli bo'lishi mumkin.

Va oddiy noto'g'ri tasavvur: "UID 0 ichkarida bo'lsa, `--privileged` xavfsiz". Yo'q: `--privileged` ham namespace chegarasini, ham seccomp va capability filtrlarini olib tashlaydi; user namespace faqat UID tarjimasini beradi. Rootless'dan ham kuchli himoya uchun user namespace + cheklangan capability + seccomp birga olinadi.

## Production'da

Konteynerning haqiqiy UID xaritasini ko'rish: `cat /proc/<pid>/uid_map` (hostdan jarayon PID'si bilan), ichkaridan `cat /proc/self/uid_map`. Hostda `/etc/subuid` va `/etc/subgid` qatorlari rootless foydalanuvchi oralig'ini beradi; oraliq boshqa foydalanuvchi bilan kesishsa, fayl egaligi chalkashadi. Mount qilingan volume'da egalik bilan muammo bo'lsa, `ls -ln` ichkaridan va hostdan bir-biriga solishtiring: ichkarida `65534` ko'rinsa xaritada yo'q UID turibdi, `0` ko'rinsa host foydalanuvchiga to'g'ri keladi.

Kubernetes'da pod uchun user namespace `spec.hostUsers: false` bilan yoqiladi (versiya va runtime qo'llab-quvvatlashiga bog'liq): shunda pod UID'lari hostda har pod uchun alohida oraliqqa map qilinadi. Limitlarni kuzatish: `/proc/sys/user/max_user_namespaces` va `ENOSPC` bilan tugagan `unshare`. Rootless konteyner ishga tushmasa, birinchi tekshiriladigan narsa `grep "^$USER:" /etc/subuid` va `/etc/subgid` (bo'sh bo'lmasligi kerak) hamda `newuidmap` setuid bitiga ega ekani.

## Xulosa

- User namespace UID/GID'larni `uid_map`/`gid_map` orqali xaritalaydi; xaritalanmagan ID `overflowuid` (65534, `nobody`) bo'lib ko'rinadi.
- Ichkarida to'liq capability bor, lekin ular faqat shu user namespace boshqaradigan resurslarga amal qiladi; hostning UTS, mount, tarmoq resurslariga yetmaydi.
- Xarita har namespace uchun bir marta yoziladi; imtiyozsiz jarayon faqat o'z UID'ini bitta qatorda, kengroq oraliqni `newuidmap` va `/etc/subuid` orqali.
- Rootless konteynerda konteyner root'i hostda oddiy foydalanuvchi: bind mount'dagi fayllar uning nomida qoladi, escape bo'lsa ham host root'iga aylanmaydi.
- User namespace hujum yuzasini kengaytiradi va yolg'iz himoya emas: seccomp, MAC va capability kamaytirish bilan birga ishlatiladi.
