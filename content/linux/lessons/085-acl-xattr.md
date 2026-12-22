---
n: 85
slug: acl-xattr
title: "ACL va extended attributes"
summary: "owner/group/other bitlari yetmaganda ishlatiladigan POSIX ACL: named user va named group yozuvlari, mask va uning effective huquqlarga ta'siri, default ACL va yangi fayllarga meros, umask'ning e'tiborsiz qolishi. ACL fayl tizimida system.posix_acl_access extended attribute sifatida saqlanadi: real mashinada uning baytlari ochiladi va kernel'ning posix_acl_permission algoritmi laboratoriyada qayta quriladi. Extended attribute namespace'lari (user, trusted, security, system), ularning ruxsat qoidalari va cp, tar kabi vositalarda yo'qolish xavfi ko'rsatiladi."
duration: 55
sources:
  - id: acl-man
    note: "acl(5): ACL yozuv turlari (ACL_USER_OBJ, ACL_USER, ACL_GROUP_OBJ, ACL_GROUP, ACL_MASK, ACL_OTHER), mask, default ACL va ruxsat tekshiruvi algoritmi"
  - id: man-xattr
    note: "xattr(7): security, system, trusted, user namespace'lar, ularning ruxsat qoidalari va 255 bayt / 64 kB limitlar"
quiz:
  - q: "`getfacl` quyidagini ko'rsatdi: `user:deploy:rw-  #effective:r--`, `mask::r--`. `deploy` faylga yoza oladimi va nega?"
    options:
      - "Ha: `user:deploy` yozuvi mask'dan ustun, undagi `w` kuchda qoladi"
      - "Yo'q: mask yuqori chegara, `rw-` bilan `r--` ning kesishmasi faqat `r--`"
      - "Yo'q: ACL qo'yilgan faylga faqat egasi yoza oladi, boshqalar o'qiydi"
      - "Ha: `#effective` faqat guruhlarga tegishli, named user'ga ta'sir qilmaydi"
    answer: 1
    explain: "Kernel named user, owning group va named group yozuvlari uchun `yozuv & mask` hisoblaydi. Mask `r--` bo'lgani uchun `w` kesib tashlangan (`#effective`). Egasining yozuvi (`user::`) va `other` mask'dan ta'sirlanmaydi. Ko'p holatda mask `chmod g-w` natijasida o'zgaradi."
  - q: "Fayl `rw-r-----`, unda `setfacl -m u:ali:r` bajarildi, keyin egasi `chmod 600 fayl` qildi. `ali` hali o'qiy oladimi?"
    options:
      - "Ha: named user yozuvi alohida saqlanadi, `chmod` uning kuchini o'zgartirmaydi"
      - "Ha: `chmod` faqat owner va other bitlariga tegadi, ACL'li faylda group'ga emas"
      - "Yo'q: bunda group bitlari mask'ni o'zgartiradi, `600` esa mask'ni `---` qiladi"
      - "Yo'q: `chmod` faylning butun ACL'ini, shu jumladan `ali` yozuvini o'chiradi"
    answer: 2
    explain: "ACL bo'lgan faylda `st_mode` ning group triadasi guruh emas, mask'ni ifodalaydi. Shuning uchun `chmod 600` mask'ni `---` ga tushiradi va named user yozuvi saqlanib qolsa ham effektiv huquq nolga tushadi (real mashinada `#effective:---` ko'rindi). ACL'ni `setfacl -b` o'chiradi. Skriptlarda `chmod` dan keyin `setfacl` ni qayta ishlatish kerak bo'ladi."
  - q: "Umumiy `/srv/proj` katalogiga default ACL qo'yilgan (`default:group:devs:rwx`). Foydalanuvchi `umask 077` bilan `touch` qildi. Yangi fayl `devs` guruhi uchun nima oladi?"
    options:
      - "Hech narsa: `umask 077` default ACL'dan keyin qo'llanib, guruhlarni yopadi"
      - "Effektiv `rw-`: umask qo'llanmaydi, mask `0666` so'rovidan olinadi"
      - "To'liq `rwx`: default ACL dastur so'ragan rejimni umuman hisobga olmaydi"
      - "Effektiv `r--`: mask `umask 022` dan olinadi, `077` esa e'tiborsiz qoladi"
    answer: 1
    explain: "Katalogda default ACL bo'lsa, umask qo'llanmaydi (umask(2)): rejim default ACL'dan va dasturning so'ralgan rejimidan olinadi. `touch` `0666` so'raydi, shuning uchun mask `rw-` bo'ladi va `devs` ning `rwx` yozuvi effektiv `rw-` bo'lib qoladi. Real mashinada aynan shu ko'rindi."
  - q: "Servis `ali` foydalanuvchisiga fayl uchun `r` bergan named user yozuvi bor, `other` esa `rwx`. `ali` yoza oladimi?"
    options:
      - "Ha: `other` dagi `rwx` hammaga tegishli, `ali` ham shu huquqni oladi"
      - "Ha: named user va `other` huquqlari yig'iladi (union), demak `w` bor"
      - "Yo'q: mos kelgan named user yozuvi qo'llanadi, `other` ga o'tilmaydi"
      - "Faqat mask `rw-` bo'lsa ha: mask `other` dagi `w` ni `ali` ga uzatadi"
    answer: 2
    explain: "Algoritm: egasi bo'lsa `user::`; aks holda mos named user bo'lsa o'sha (va mask); aks holda guruh yozuvlari; faqat hech biri mos kelmasa `other`. Named user yozuvi shuning uchun `other` dan torroq bo'lishi ham mumkin: ruxsatni cheklash uchun ham ishlatish mumkin. Bundan farq qiladigan faqat guruhlar: ularda bir nechta mos yozuvdan birortasi yetarli."
  - q: "Backup skripti `cp -r /srv/data /backup` bilan ko'chirdi, tiklangan fayllarda ACL va `user.checksum` atributlari yo'q. Nima qilish kerak?"
    options:
      - "Backup ni qayta ishga tushirish, bu normal"
      - "ACL va xattr faylning ichida saqlanadi, shuning uchun yo'qolishi mumkin emas, ehtimol disk xatosi"
      - "Faqat root bilan ko'chirish"
      - "Atributlarni saqlovchi opsiyalar bilan ko'chirish: `cp -a`, `rsync -aAX`, `tar --acls --xattrs`"
    answer: 3
    explain: "ACL va xattr faylning ma'lumoti emas, inode bilan bog'liq metama'lumot; oddiy `cp -r` ularni ko'chirmaydi (real tekshiruvda `cp` dan keyin `user.*` yo'qoldi, `cp -a` ularni saqladi). Backup vositasi ularni qo'llab-quvvatlashini va tiklashda target fayl tizimida ham yoqilganini tekshiring. Root bilan ko'chirish bu holatni o'zgartirmaydi."
  - q: "`setfattr -n trusted.tag -v 1 fayl` oddiy foydalanuvchi uchun `Operation not permitted` beradi, `user.tag` esa fayl egasi uchun ishlaydi. Nega?"
    options:
      - "`trusted.*` `CAP_SYS_ADMIN` talab qiladi, `user.*` fayl bitlariga qaraydi"
      - "`user.*` hamma uchun doim ochiq, `trusted.*` esa fayl egasigagina yopiq"
      - "`trusted.*` UID bo'yicha tekshiriladi: uni faqat egasi UID 0 bo'lgan fayl oladi"
      - "ext4 faqat `user.*` ni saqlaydi, `trusted.*` yozish uchun boshqa FS kerak"
    answer: 0
    explain: "xattr(7): `trusted` namespace `CAP_SYS_ADMIN` talab qiladi, `user` esa fayl ruxsat bitlariga bog'langan (regular fayl va katalog uchun). `security.*` (masalan `security.capability`, `security.selinux`) xavfsizlik modullari qoidasiga tayanadi, `system.*` (ACL) esa kernel tomonidan boshqariladi. Tekshiruv UID emas, capability bo'yicha."
task:
  title: "ACL bo'yicha kirish tekshiruvi"
  prompt: |
    `canAccess(acl, owner, cred, want)` funksiyasini yozing: Linux kernel'ining `posix_acl_permission` algoritmini takrorlaydi.

    - `acl` - yozuvlar massivi `{ tag, id?, perm }`. `tag`: `"user_obj"`, `"user"`, `"group_obj"`, `"group"`, `"mask"`, `"other"`. `perm` - 3 bitli son (r=4, w=2, x=1). `id` faqat `user` va `group` uchun (UID yoki GID).
    - `owner` - `{ uid, gid }`: faylning egasi va guruhi. `cred` - `{ uid, gid, groups }`: jarayonning filesystem UID'i, asosiy GID'i va qo'shimcha guruhlari. `want` - so'ralgan huquqlar (3 bitli maska; hammasi bo'lishi shart).
    - Tartib: (1) `cred.uid === owner.uid` bo'lsa `user_obj` hal qiladi (mask qo'llanmaydi). (2) Aks holda mos `user` yozuvi bo'lsa, `perm & mask` hal qiladi (mask yozuvi bo'lmasa faqat `perm`), boshqa yozuvlarga o'tilmaydi. (3) Aks holda jarayon guruhlari (`gid` va `groups`) ichida `owner.gid` bo'lsa `group_obj`, yoki `group` yozuvining `id` si bo'lsa, o'sha yozuvlar ko'rib chiqiladi: ulardan birortasi (mask bilan) kerakli huquqlarni to'liq bersa ruxsat, aks holda (mos yozuv bo'lgan bo'lsa) rad etiladi. (4) Hech narsa mos kelmasa `other` hal qiladi.

    Funksiya `true`/`false` qaytaradi.
  lang: ts
  starter: |
    type Tag = "user_obj" | "user" | "group_obj" | "group" | "mask" | "other";
    type Entry = { tag: Tag; id?: number; perm: number };
    type Cred = { uid: number; gid: number; groups: number[] };

    const R = 4, W = 2, X = 1;

    function canAccess(acl: Entry[], owner: { uid: number; gid: number }, cred: Cred, want: number): boolean {
      // TODO: tartib: owner -> named user -> guruhlar (group_obj, group) -> other; mask'ni unutmang
      const find = (tag: Tag) => acl.find((e) => e.tag === tag);
      const has = (e?: Entry) => !!e && (e.perm & want) === want;
      if (cred.uid === owner.uid) return has(find("user_obj"));
      return has(find("other"));
    }

    const acl: Entry[] = [
      { tag: "user_obj", perm: R | W },
      { tag: "user", id: 2001, perm: R },
      { tag: "group_obj", perm: R },
      { tag: "mask", perm: R },
      { tag: "other", perm: 0 },
    ];
    console.log(canAccess(acl, { uid: 1000, gid: 1000 }, { uid: 2001, gid: 2001, groups: [] }, R));
  solution: |
    type Tag = "user_obj" | "user" | "group_obj" | "group" | "mask" | "other";
    type Entry = { tag: Tag; id?: number; perm: number };
    type Cred = { uid: number; gid: number; groups: number[] };

    const R = 4, W = 2, X = 1;

    function canAccess(acl: Entry[], owner: { uid: number; gid: number }, cred: Cred, want: number): boolean {
      const find = (tag: Tag) => acl.find((e) => e.tag === tag);
      const has = (e?: Entry) => !!e && (e.perm & want) === want;
      const mask = find("mask");
      const masked = (e: Entry) => (mask ? e.perm & mask.perm : e.perm);
      const ok = (e: Entry) => (masked(e) & want) === want;
      if (cred.uid === owner.uid) return has(find("user_obj"));
      const named = acl.find((e) => e.tag === "user" && e.id === cred.uid);
      if (named) return ok(named);
      const mine = new Set([cred.gid, ...cred.groups]);
      let matched = false;
      for (const e of acl) {
        const hit = (e.tag === "group_obj" && mine.has(owner.gid)) || (e.tag === "group" && mine.has(e.id!));
        if (!hit) continue;
        matched = true;
        if (ok(e)) return true;
      }
      if (matched) return false;
      return has(find("other"));
    }

    const acl: Entry[] = [
      { tag: "user_obj", perm: R | W },
      { tag: "user", id: 2001, perm: R },
      { tag: "group_obj", perm: R },
      { tag: "mask", perm: R },
      { tag: "other", perm: 0 },
    ];
    console.log(canAccess(acl, { uid: 1000, gid: 1000 }, { uid: 2001, gid: 2001, groups: [] }, R));
  solutionNotes: |
    - Kernel tartibi qat'iy: owner, so'ng named user, so'ng guruhlar, oxirida other. Birinchi mos tur hal qiladi: named user yozuvi topilsa, `other` ga o'tilmaydi (u torroq bo'lsa ham).
    - Mask egasining `user_obj` va `other` ga ta'sir qilmaydi; named user, `group_obj` va named group yozuvlariga qo'llanadi (`perm & mask`). Mask yozuvi bo'lmasa (minimal ACL) hech narsa kesilmaydi.
    - Guruhlarda union qoidasi: jarayon bir nechta mos guruhda bo'lishi mumkin va birortasi yetarli bo'lsa ruxsat beriladi, lekin mos yozuv bo'lib hech biri yetmasa, `other` ga tushilmaydi (rad etiladi).
    - Starter faqat egasi va `other`ni tekshiradi, shuning uchun named user va guruh testlari yiqiladi.
  checklist:
    - "Egasi uchun mask qo'llanmaydi, `user_obj` hal qiladi"
    - "Named user yozuvi `perm & mask` bilan tekshiriladi va `other` ga o'tilmaydi"
    - "`group_obj` faqat faylning guruhi jarayon guruhlarida bo'lsa ko'riladi, named group `id` bo'yicha"
    - "Bir nechta mos guruhdan birortasi yetarli bo'lsa ruxsat beriladi"
    - "Mos guruh bo'lib hech biri yetmasa `other` ga tushmaydi; mos kelmasa `other` hal qiladi"
---

## Muammo

Hisobot servisi `/srv/reports/q4.csv` faylini yozadi. Fayl egasi `report` foydalanuvchisi, guruhi `report`, rejimi `0640`. Endi shu faylni o'qishi kerak bo'lgan ikkinchi servis (`billing`) va analitik `ali` bor. Faylni `billing` guruhiga o'tkazsangiz, `report` guruhidagi boshqa servislar yopiladi. `other` ga o'qishni ochsangiz, tizimdagi har kim o'qiydi. Klassik owner/group/other modeli faqat bitta guruhni biladi, shuning uchun "bu faylni aynan shu ikki foydalanuvchi o'qisin" deyishning yo'li yo'q.

Yana bir xil tipik holat: umumiy `/srv/proj` katalogida bir necha jamoa ishlaydi, har biri o'z fayllarini yaratadi, va yangi fayllar default'da boshqa jamoalarga yopiq bo'ladi (`umask 022`) yoki ochilib ketadi (`umask 002`). Bu darsda shu muammolarni hal qiluvchi mexanizmni ko'ramiz: **ACL** (access control list), va uning ostida yotgan **extended attributes**.

## Asosiy g'oya

### POSIX ACL nima

ACL faylga ixtiyoriy sondagi alohida foydalanuvchi va guruhlar uchun huquq yozuvlarini qo'shadi. Yozuv turlari (acl(5)):

| Tur | Ma'nosi | `getfacl` da |
|-----|---------|--------------|
| `ACL_USER_OBJ` | fayl egasi | `user::rw-` |
| `ACL_USER` | aniq bir foydalanuvchi (named user) | `user:ali:r--` |
| `ACL_GROUP_OBJ` | faylning guruhi | `group::r--` |
| `ACL_GROUP` | aniq bir guruh (named group) | `group:billing:r--` |
| `ACL_MASK` | named user, group_obj va named group'larning yuqori chegarasi | `mask::r--` |
| `ACL_OTHER` | qolganlar | `other::---` |

Asosiy uch yozuv (`user::`, `group::`, `other::`) klassik rejim bilan ekvivalent. Named yozuvlar qo'shilganda mask yozuvi majburiy paydo bo'ladi. Buyruqlar: `setfacl -m u:ali:r fayl` yozuv qo'shadi, `setfacl -x u:ali fayl` o'chiradi, `setfacl -b fayl` hammasini olib tashlaydi, `getfacl fayl` ko'rsatadi. `ls -l` da ACL'li fayl rejimi oxirida `+` bilan belgilanadi.

### Mask va chmod

Mask eng ko'p chalkashtiradigan joy. U yuqori chegara: named user, owning group va named group yozuvlarining haqiqiy huquqi `yozuv & mask` bo'ladi, `getfacl` buni `#effective:` bilan ko'rsatadi. Egasi (`user::`) va `other` mask'dan ta'sirlanmaydi. Ikkinchi nozik joy: ACL'li faylda `st_mode` ning group triadasi endi guruhni emas, **mask'ni** ifodalaydi. Shuning uchun `chmod g-w` yoki `chmod 600` named yozuvlar tegmagan holda ularni kesadi. Real mashinada fayl `640` edi, `setfacl -m u:l85b:r` dan keyin `ls -l` rejimi `rw-r-----+` bo'lib qoldi, `chmod 600` dan keyin esa:

```text
user::rw-
user:l85b:r--	#effective:---
group::r--	#effective:---
mask::---
other::---
```

Named yozuv saqlanib qoldi, lekin effektiv huquq `---`; `cat` shu foydalanuvchi uchun `Permission denied` berdi. Bu skriptlarda tez-tez uchraydigan xato: deploy skripti oxirida `chmod 600` qiladi va ACL beradigan huquqlar jimgina yo'qoladi.

### Ruxsat tekshiruvi tartibi

Kernel algoritmi (`fs/posix_acl.c`, `posix_acl_permission`) yozuvlarni tartib bilan ko'radi:

1. Jarayonning filesystem UID'i fayl egasi bo'lsa, `user::` hal qiladi. Mask qo'llanmaydi.
2. Aks holda mos named user yozuvi bo'lsa, `yozuv & mask` hal qiladi. Boshqa yozuvlarga **o'tilmaydi**: bu yozuv `other` dan torroq bo'lsa ham rad etiladi.
3. Aks holda jarayon guruhlaridan biri faylning guruhiga (`group::`) yoki named group'ga mos bo'lsa, ular ko'rib chiqiladi. Mos yozuvlardan birortasi (mask bilan) so'ralgan huquqlarni bersa, ruxsat; mos yozuv bor-u hech biri yetmasa, rad etish (`other` ga tushilmaydi).
4. Hech narsa mos kelmasa `other` hal qiladi.

Birinchi mos tur qaror chiqargani sababli ACL cheklash uchun ham ishlaydi: `u:ali:---` qo'shsangiz, `other r--` bo'lsa ham `ali` o'qiy olmaydi. Guruhlarda esa union ishlaydi: bir necha guruhga a'zo jarayon uchun eng keng mos yozuv hisobga olinadi.

## Chuqurroq: default ACL, saqlanishi va extended attributes

### Default ACL

Katalogda ikkinchi, "default" ACL bo'lishi mumkin: u katalogning o'ziga ta'sir qilmaydi, faqat ichida yaratiladigan yangi fayl va kataloglarga nusxalanadi (yangi kataloglar default'ni ham meros qiladi). `setfacl -d -m g:devs:rwx katalog` shunday qiladi. Muhim qoida (umask(2)): katalogda default ACL bo'lsa, `umask` e'tiborsiz qoldiriladi: yangi faylning ACL'i default ACL'dan olinadi va faqat dastur so'ragan rejim bilan kesiladi. `open(path, O_CREAT, 0666)` so'rasa, mask `rw-` bo'ladi; `mkdir` `0777` so'raydi, shuning uchun kataloglar to'liq huquqni saqlaydi. Quyida buni real va laboratoriya natijasi bilan solishtiramiz. Natija: setgid katalog (84-dars) guruhni meros qildiradi, default ACL esa huquqlarni meros qildiradi; umumiy katalog uchun ikkalasi birga ishlatiladi.

### ACL qayerda saqlanadi

ACL alohida disk strukturasi emas: u fayl tizimida `system.posix_acl_access` (va katalogda `system.posix_acl_default`) deb nomlangan extended attribute sifatida saqlanadi. Qiymat binar: 4 baytlik versiya (`2`, little-endian), keyin har yozuv 8 bayt: `tag` (u16), `perm` (u16), `id` (u32; yozuvda id bo'lmasa `0xffffffff`). `tag` qiymatlari: `0x01` user_obj, `0x02` user, `0x04` group_obj, `0x08` group, `0x10` mask, `0x20` other. Klassik rejim bitlari esa inode'da qoladi; ACL bo'lganda ular mask bilan sinxronlanadi. Shu sababli ACL'ni qo'llab-quvvatlamaydigan vositalar (oddiy `cp`, ba'zi `tar`, `rsync` opsiyasiz) uni yo'qotadi.

### Extended attributes

Extended attribute (xattr) - fayl yoki katalogga biriktirilgan `nom=qiymat` juftligi (xattr(7)). Nom `namespace.nom` ko'rinishida. Nom 255 baytgacha, qiymat 64 kB gacha (VFS chegarasi, fayl tizimi torroq cheklashi mumkin). ext4 xattr'larni imkon bo'lsa inode ichidagi bo'sh joyda (256 baytli inode'da asosiy maydonlardan keyin qolgan qismda), aks holda alohida bitta blokda saqlaydi (ext4 hujjati). Namespace'lar:

| Namespace | Kim o'qiydi/yozadi | Nima uchun |
|-----------|--------------------|------------|
| `user.*` | fayl bitlari bo'yicha: o'qish uchun `r`, yozish uchun `w`; faqat oddiy fayl va katalog | ilova metama'lumoti (MIME turi, checksum) |
| `trusted.*` | faqat `CAP_SYS_ADMIN` | user space tizim vositalari |
| `security.*` | xavfsizlik moduli qoidasi; modul yo'q bo'lsa o'qish hammaga, yozish `CAP_SYS_ADMIN` | SELinux yorlig'i, file capability (86, 89-darslar) |
| `system.*` | kernel boshqaradi | ACL |

Eslatma: xattr bilan ACL va capability'lar bir mexanizmga tayanadi. `getfattr -d -m - fayl` hamma namespace'ni ko'rsatadi (default'da faqat `user.`).

## Misol: ACL baytlari va tekshiruv

Real mashinada ACL'li faylning `system.posix_acl_access` qiymatini `getfattr -e hex` bilan oldik. Fayl: egasi `root`, rejim `644`, unga `setfacl -m u:l85c:r` qo'shilgan:

```bash
setfacl -m u:l85c:r x.txt
getfattr -d -m - -e hex x.txt
```

```text
# file: x.txt
system.posix_acl_access=0x0200000001000600ffffffff020004005375000004000400ffffffff10000400ffffffff20000400ffffffff
user.checksum=0x7368613235363a61623132
user.owner_team=0x62696c6c696e67
```

Bu hex'ni laboratoriyada ochamiz. Ikkinchi qatorda `user.owner_team` qiymati ASCII `billing` ekanini ham ko'rasiz:

```os run
const acl = os.hex("0200000001000600ffffffff020004005375000004000400ffffffff10000400ffffffff20000400ffffffff");
const TAGS: Record<number, string> = { 0x01: "user_obj", 0x02: "user", 0x04: "group_obj", 0x08: "group", 0x10: "mask", 0x20: "other" };
const rwx = (p: number) => (p & 4 ? "r" : "-") + (p & 2 ? "w" : "-") + (p & 1 ? "x" : "-");
const r = new os.Reader(acl, 0, { little: true });
console.log("versiya:", r.u32());
const rows = [];
for (let i = 0; i < 5; i++) {
  const tag = r.u16(), perm = r.u16(), id = r.u32();
  rows.push({ tag: TAGS[tag], perm: rwx(perm), id: id === 0xffffffff ? "-" : id });
}
os.table(rows);
console.log("user.owner_team =", os.ascii(os.hex("62696c6c696e67")));
```

```text
versiya: 2
 tag       | perm | id
-----------+------+-------
 user_obj  | rw-  | -
 user      | r--  | 30035
 group_obj | r--  | -
 mask      | r--  | -
 other     | r--  | -
user.owner_team = billing
```

Yozuvlar aynan `getfacl` ko'rsatganiga mos: egasi `rw-`, named user `30035` (`l85c`) `r--`, group_obj `r--`, mask `r--`, other `r--`. Endi tekshiruv algoritmi: kernel tartibini (egasi, named user, guruhlar, other) funksiyaga solamiz va real sinovlarni takrorlaymiz. Birinchi to'plam - `rep.txt`: `user::rw-`, `user:l85b:r--`, `group::r--`, `other::---`, mask `r--`; keyin `chmod 600` mask'ni `---` ga o'zgartirgan holat:

```os run
type Entry = { tag: string; id?: number; perm: number };
type Cred = { uid: number; gid: number; groups: number[] };
function allowed(acl: Entry[], owner: { uid: number; gid: number }, c: Cred, want: number) {
  const mask = acl.find((e) => e.tag === "mask");
  const eff = (e: Entry) => (mask ? e.perm & mask.perm : e.perm);
  const ok = (p: number) => (p & want) === want;
  if (c.uid === owner.uid) return ok(acl.find((e) => e.tag === "user_obj")!.perm);
  const u = acl.find((e) => e.tag === "user" && e.id === c.uid);
  if (u) return ok(eff(u));
  const gs = new Set([c.gid, ...c.groups]);
  const hits = acl.filter((e) => (e.tag === "group_obj" && gs.has(owner.gid)) || (e.tag === "group" && gs.has(e.id!)));
  if (hits.length) return hits.some((e) => ok(eff(e)));
  return ok(acl.find((e) => e.tag === "other")!.perm);
}
const owner = { uid: 30033, gid: 0 }; // l85a:root
const acl: Entry[] = [
  { tag: "user_obj", perm: 6 }, { tag: "user", id: 30034, perm: 4 }, { tag: "group_obj", perm: 4 },
  { tag: "mask", perm: 4 }, { tag: "other", perm: 0 },
];
const kimlar: [string, Cred][] = [["l85a (egasi)", { uid: 30033, gid: 30033, groups: [] }], ["l85b (named user)", { uid: 30034, gid: 30034, groups: [] }], ["l85c (begona)", { uid: 30035, gid: 30035, groups: [] }]];
const chmod600 = acl.map((e) => (e.tag === "mask" ? { ...e, perm: 0 } : e));
os.table(kimlar.map(([nom, c]) => ({
  foydalanuvchi: nom,
  "o'qish (mask r--)": allowed(acl, owner, c, 4),
  "o'qish (chmod 600 dan keyin)": allowed(chmod600, owner, c, 4),
})));
```

```text
 foydalanuvchi     | o'qish (mask r--) | o'qish (chmod 600 dan keyin)
-------------------+-------------------+------------------------------
 l85a (egasi)      | true              | true
 l85b (named user) | true              | false
 l85c (begona)     | false             | false
```

Real mashinada ham `l85b` birinchi holatda `cat` bilan o'qidi (`read ok`), `l85c` `denied` oldi, `chmod 600` dan keyin esa `l85b` ham `Permission denied` oldi. `l85a` egasi bo'lgani uchun mask unga tegmaydi.

Default ACL va umask. Katalog `proj`: `default:group:l85g:rwx`, `default:other::---`. Foydalanuvchi `umask 077` bilan `touch new.txt` va `mkdir sub` qildi. Real natija:

```bash
setfacl -d -m g:l85g:rwx,o::--- proj
su -s /bin/bash l85a -c 'umask 077; touch /tmp/l85/proj/new.txt; mkdir /tmp/l85/proj/sub'
getfacl -c proj/new.txt; ls -l proj
```

```text
user::rw-
group::rwx	#effective:rw-
group:l85g:rwx	#effective:rw-
mask::rw-
other::---

total 4
-rw-rw----+ 1 l85a root    0 Dec 15 17:53 new.txt
drwxrws---+ 2 l85a root 4096 Dec 15 17:53 sub
```

`umask 077` guruh huquqini o'chirmadi: fayl `rw-rw----`, guruh `rw-` oldi. Katalog `sub` esa to'liq `rwx` va setgid oldi. Laboratoriyada yangi fayl ACL'ini default ACL va so'ralgan rejimdan hisoblaymiz (kernel'ning `posix_acl_create` g'oyasi: har yozuvning huquqi so'ralgan rejimning mos triadasi bilan kesiladi, mask esa group triadasi bilan):

```os run
type E = { tag: string; id?: number; perm: number };
const rwx = (p: number) => (p & 4 ? "r" : "-") + (p & 2 ? "w" : "-") + (p & 1 ? "x" : "-");
const defaultAcl: E[] = [
  { tag: "user_obj", perm: 7 }, { tag: "group_obj", perm: 7 }, { tag: "group", id: 30036, perm: 7 }, { tag: "mask", perm: 7 }, { tag: "other", perm: 0 },
];
function create(def: E[], requested: number): E[] {
  const [u, g, o] = [(requested >> 6) & 7, (requested >> 3) & 7, requested & 7];
  return def.map((e) => ({ ...e, perm: e.perm & (e.tag === "user_obj" ? u : e.tag === "mask" ? g : e.tag === "other" ? o : 7) }));
}
const show = (nom: string, acl: E[]) => {
  const mask = acl.find((e) => e.tag === "mask")!.perm;
  console.log(nom);
  for (const e of acl) {
    const eff = ["user", "group_obj", "group"].includes(e.tag) ? e.perm & mask : e.perm;
    console.log("  " + (e.tag + (e.id ? ":" + e.id : "")).padEnd(16), rwx(e.perm), eff !== e.perm ? "#effective:" + rwx(eff) : "");
  }
};
show("touch (0666), umask e'tiborsiz:", create(defaultAcl, 0o666));
show("mkdir (0777):", create(defaultAcl, 0o777));
```

```text
touch (0666), umask e'tiborsiz:
  user_obj         rw- 
  group_obj        rwx #effective:rw-
  group:30036      rwx #effective:rw-
  mask             rw- 
  other            --- 
mkdir (0777):
  user_obj         rwx 
  group_obj        rwx 
  group:30036      rwx 
  mask             rwx 
  other            --- 
```

`touch` uchun mask `rw-` bo'ldi va group yozuvlari effektiv `rw-`: real `getfacl` natijasiga aynan mos. `mkdir` esa to'liq `rwx` qoldirdi. Bu model, kernel'ning to'liq `posix_acl_create` mantig'i emas (masalan mask yozuvi bo'lmagan ACL'da guruh triadasi group_obj'ga tushadi), lekin umask ishtirok etmasligi va mask kesilishini to'g'ri ko'rsatadi.

### xattr real mashinada

Quyidagi ketma-ketlik bir fayl ustida bajarildi: `user.*` atributlarini qo'yish, begona foydalanuvchi uchun rad etilishi, `cp` va `cp -a` farqi:

```bash
setfattr -n user.owner_team -v billing x.txt
su -s /bin/bash l85c -c 'setfattr -n user.hack -v 1 /tmp/l85/x.txt'
cp x.txt y.txt; getfattr -d y.txt
cp -a x.txt z.txt; getfattr -d z.txt; getfacl -c z.txt
```

```text
setfattr: /tmp/l85/x.txt: Permission denied
# file: z.txt
user.checksum="sha256:ab12"
user.owner_team="billing"

user::rw-
user:l85c:r--
group::r--
mask::r--
other::r--
```

`x.txt` egasi `root`, rejimi `644`: begona foydalanuvchi `user.*` yoza olmadi (`Permission denied`, chunki `user.*` yozish fayl yozish huquqiga tenglashadi). `cp` oddiy nusxada `getfattr -d y.txt` hech narsa chiqarmadi: atributlar ko'chmadi. `cp -a` ham atribut, ham ACL'ni saqladi. `trusted.t` esa root tomonidan qo'yilib, `getfattr -m trusted` bilan ko'rindi; oddiy foydalanuvchi uchun u ko'rinmaydi.

### Mashq: ACL bo'yicha kirish tekshiruvi

`canAccess` funksiyasini yozing. Starter faqat egasi va `other` ni tekshiradi, shuning uchun named user va guruh testlari yiqiladi.

```os run
type Tag = "user_obj" | "user" | "group_obj" | "group" | "mask" | "other";
type Entry = { tag: Tag; id?: number; perm: number };
type Cred = { uid: number; gid: number; groups: number[] };

const R = 4, W = 2, X = 1;

function canAccess(acl: Entry[], owner: { uid: number; gid: number }, cred: Cred, want: number): boolean {
  // TODO: tartib: owner -> named user -> guruhlar (group_obj, group) -> other; mask'ni unutmang
  const find = (tag: Tag) => acl.find((e) => e.tag === tag);
  const has = (e?: Entry) => !!e && (e.perm & want) === want;
  if (cred.uid === owner.uid) return has(find("user_obj"));
  return has(find("other"));
}

const acl: Entry[] = [
  { tag: "user_obj", perm: R | W },
  { tag: "user", id: 2001, perm: R },
  { tag: "group_obj", perm: R },
  { tag: "mask", perm: R },
  { tag: "other", perm: 0 },
];
console.log(canAccess(acl, { uid: 1000, gid: 1000 }, { uid: 2001, gid: 2001, groups: [] }, R));
```

```os test
const own = { uid: 10, gid: 20 };
const base: Entry[] = [
  { tag: "user_obj", perm: R | W | X }, { tag: "user", id: 11, perm: R | W }, { tag: "group_obj", perm: R },
  { tag: "group", id: 30, perm: R | W }, { tag: "group", id: 31, perm: X }, { tag: "mask", perm: R | W }, { tag: "other", perm: R },
];
const c = (uid: number, gid: number, groups: number[] = []) => ({ uid, gid, groups });
check("egasi uchun mask qo'llanmaydi (x bor)", () => canAccess(base, own, c(10, 20), X) === true);
check("named user yozuvi mask bilan kesiladi", () => canAccess(base, own, c(11, 99), R | W) === true && canAccess(base, own, c(11, 99), X) === false);
check("named user yozuvi torroq bo'lsa other'ga tushilmaydi", () => canAccess([...base.filter((e) => e.tag !== "user"), { tag: "user", id: 11, perm: 0 }], own, c(11, 99), R) === false);
check("faylning guruhi a'zosi group_obj bo'yicha o'qiydi, yoza olmaydi", () => canAccess(base, own, c(50, 20), R) === true && canAccess(base, own, c(50, 20), W) === false);
check("bir nechta guruhdan birortasi yetarli (union)", () => canAccess(base, own, c(50, 99, [31, 30]), W) === true);
check("mos guruh bor-u yetmasa other'ga tushmaydi", () => canAccess(base, own, c(50, 99, [31]), R) === false);
check("hech narsa mos kelmasa other hal qiladi; mask yo'q ACL'da kesilmaydi", () => canAccess(base, own, c(77, 77), R) === true && canAccess([{ tag: "user_obj", perm: 6 }, { tag: "group_obj", perm: 7 }, { tag: "other", perm: 0 }], own, c(5, 20), R | W | X) === true);
```

## Qachon qo'llamaslik kerak

ACL kuchli, lekin murakkablikni oshiradi. Qo'llamaslik kerak bo'lgan holatlar:

- **Oddiy guruh yetarli.** Ikkita servis bitta faylni o'qisa, ularni umumiy guruhga qo'shib, setgid katalogdan foydalaning (84-dars). Har fayl uchun alohida ACL yozuvi tekshirib bo'lmaydigan "qo'lda sozlangan" holatga olib keladi.
- **`ls -l` ga ishonish.** `+` belgisi bor faylda rejimdagi group triadasi mask, shuning uchun `ls -l` ko'rsatgan huquqlar to'liq haqiqat emas. Auditda `getfacl -R` ishlating.
- **Backup va ko'chirishni tekshirmaslik.** `cp`, `scp`, `rsync` (opsiyasiz), arxivlar ACL va xattr'ni yo'qotadi. Yo'qolish jimgina sodir bo'lib, huquqlar kengayib yoki torayib qolishi mumkin. `cp -a`, `rsync -aAX`, `tar --acls --xattrs` qo'llab-quvvatlashini sinab ko'ring.
- **Konteyner va tarmoq fayl tizimlarida.** Volume ACL'ni qo'llab-quvvatlamasligi mumkin (ba'zi NFS sozlamalari, `noacl` mount); `overlayfs` ostidagi qatlamlarda xattr'lar ishlashi kernel va fayl tizimiga bog'liq. Kerakli joyda sinab oling.
- **xattr'ni ma'lumot bazasi sifatida ishlatish.** Qiymat 64 kB gacha va fayl tizimi cheklagan, nusxalash vositalari tushirib ketadi. Muhim metama'lumot alohida saqlanadi.
- **`user.*` ga ishonib xavfsizlik qaror qabul qilish.** Fayl egasi `user.*` ni o'zi o'zgartira oladi. Xavfsizlik belgilari `security.*` (modul nazoratida) yoki `trusted.*` da turishi kerak.

## Production'da

Ruxsat muammosida `getfacl -p fayl katalog` va `namei -l yo'l` birgalikda ko'rsating: ACL yozuvlari va `#effective` ustuni. Umumiy katalog uchun yaratishdagi qoida: `chgrp devs dir; chmod 2770 dir; setfacl -m g:devs:rwx dir; setfacl -d -m g:devs:rwx,o::--- dir`. Ko'chirishda ACL va xattr saqlanganini tekshiring: `getfacl -R src | md5sum` va `dst` uchun ham. ACL va xattr uchun fayl tizimi qo'llab-quvvatlashini `findmnt -o TARGET,FSTYPE,OPTIONS` bilan ko'ring (`noacl` opsiyasi bo'lmasligi kerak) va fayl ustida `setfacl` sinab ko'ring. Xattr kodni o'qish: `getfattr -d -m - -e hex fayl` hamma namespace'ni binar ko'rinishda chiqaradi, `system.posix_acl_access` esa yuqoridagi formatda. Kod ichida kirish tekshiruvini qayta amalga oshirmang: `access(2)` yoki shunchaki ochib, `EACCES` ni qayta ishlang, chunki ACL, mask, LSM va namespace natijani o'zgartiradi.

## Xulosa

- ACL klassik owner/group/other modeliga named user va named group yozuvlari qo'shadi; named yozuvlar bo'lsa mask yozuvi majburiy.
- Mask named user va guruh yozuvlarining yuqori chegarasi; `chmod` ning group bitlari ACL'li faylda mask'ni o'zgartiradi, shuning uchun `chmod 600` named huquqlarni jimgina nolga tushirishi mumkin.
- Kernel tartibi: egasi, named user (birinchi mos yozuv hal qiladi), guruhlar (birortasi yetarli), other. Named user yozuvi cheklash uchun ham ishlaydi.
- Default ACL katalogda yangi fayllarga huquqlarni meros qiladi va umask'ni e'tiborsiz qoldiradi; umumiy loyiha kataloglari uchun setgid va default ACL birga ishlatiladi.
- ACL `system.posix_acl_access` extended attribute'ida binar yozuvlar sifatida saqlanadi; xattr namespace'lari `user`, `trusted`, `security`, `system` turli ruxsat qoidalariga ega.
- ACL va xattr faylning ma'lumoti emas, shuning uchun backup va ko'chirish vositalari ularni saqlashi aniq tekshirilishi kerak (`cp -a`, `rsync -aAX`, `tar --acls --xattrs`).
