---
n: 57
slug: fayl-butunligi
title: "Fayl butunligi: hash, FIM va raqamli imzo"
summary: "Fayl o'zgarganini qanday isbotlaysiz: hash, baseline, FIM (file integrity monitoring) va raqamli imzo nimani ko'rsatadi va nimani ko'rsatmaydi. AIDE uslubidagi davriy taqqoslash bilan inotify uslubidagi real vaqtli kuzatuvning farqi, tasdiqlangan o'zgarish oynasi, shovqin va baseline himoyasi. Laboratoriyada to'rt o'zgarishni ajratib, baseline muhrini tekshiradigan hisobot yozasiz."
duration: 50
sources:
  - id: nist-800-53
    note: "SI-7 (Software, Firmware, and Information Integrity): ruxsatsiz o'zgarishni aniqlash vositalari va aniqlanganda bajariladigan amallar"
  - id: nist-fips-180-4
    note: "SHA oilasi, message digest tushunchasi va digest'ning raqamli imzo hamda HMAC bilan ishlatilishi"
  - id: aide-docs
    note: "AIDE: konfiguratsiyadagi qoidalardan ma'lumotlar bazasi, keyin taqqoslash; tekshiriladigan fayl atributlari"
  - id: man-inotify
    note: "inotify cheklovlari: foydalanuvchi va process haqida ma'lumot yo'qligi, rekursiv emasligi, navbat to'lishi, tarmoq fayl tizimi va mmap"
  - id: man-inode
    note: "mtime mazmun o'zgarishida, ctime esa mode, egalik va boshqa holat o'zgarishida yangilanadi; utime mtime'ni o'zgartiradi"
quiz:
  - q: "`sshd_config` hash'i baseline'dagidan farq qildi. Bu nimani isbotlaydi?"
    options:
      - "Host buzilganini: sozlama fayli faqat hujumda o'zgaradi"
      - "Mazmun baseline'dagidan boshqaligini; kim, qachon va nega ekani boshqa manbadan"
      - "`root` bo'lmagan begona akkaunt o'zgartirganini, chunki `root` yozganda hash saqlanadi"
      - "`sshd` allaqachon yangi sozlama bilan ishlab, parol orqali kirishni qabul qilayotganini"
    answer: 1
    explain: "Hash faqat mazmun farqini ko'rsatadi. Muallif va sabab audit logi, tiket va o'zgarish oynasidan keladi. Sozlama kuchga kirishi uchun xizmat uni qayta o'qishi kerak, buni ham alohida tekshirasiz."
  - q: "`/usr/bin/ss` mazmuni o'zgarmagan, lekin mode `0755` dan `4755` ga o'tgan. Qaysi fikr to'g'ri?"
    options:
      - "Mazmun hash'i bir xil, shuning uchun farq e'tiborsiz qoldirilib, baseline yangilanadi"
      - "mtime eski bo'lgani uchun ruxsat o'zgarishi ham baseline olinishidan oldin qilingan"
      - "`4755` faqat ro'yxatdagi ko'rinishni o'zgartiradi, dastur huquqiga ta'sir qilmaydi"
      - "Metama'lumot alohida tekshiriladi: chmod mtime'ni yangilamaydi, `4` esa setuid biti"
    answer: 3
    explain: "Mazmun hash'i ruxsatlarni ko'rmaydi. inode(7) ga ko'ra mode o'zgarishi mtime'ni emas, ctime'ni yangilaydi. setuid biti dasturni egasi huquqida ishga tushiradi."
  - q: "Fayl o'zgarishi tasdiqlangan deploy oynasiga tushdi (`CHG-118`). Nega bu hali to'liq isbot emas?"
    options:
      - "Oyna faqat vaqt va yo'lni solishtiradi: ichida begona o'zgarish ham bo'lishi mumkin"
      - "Tiket raqami oddiy matn bo'lgani uchun FIM uni fayl farqi bilan bog'lay olmaydi"
      - "FIM deploy paytida o'chirib qo'yiladi, shuning uchun oynadagi farqlar aslida yozilmaydi"
      - "Oynadagi fayllar uchun digest hisoblanmaydi, faqat fayl nomlari o'zaro taqqoslanadi"
    answer: 0
    explain: "Oyna shovqinni kamaytiradi. Kutilgan hash yoki artefakt imzosi bilan solishtirish kuchliroq dalil beradi."
  - q: "Baseline fayli kuzatilayotgan serverning o'zida saqlanadi. Asosiy xavf nima?"
    options:
      - "Baseline kattalashib, serverning diskini to'ldirib qo'yishi"
      - "Digest hisoblash server resursini yeb, tekshiruv paytida ilovani sekinlashtirishi"
      - "Yozish huquqini olgan kishi faylni ham, baseline'ni ham o'zgartira olishi"
      - "Baseline'ni o'qigan kishi digestlardan sozlama fayllarining mazmunini tiklab olishi"
    answer: 2
    explain: "Hash kalitsiz hisoblanadi, shuning uchun yangi baseline ham to'g'ri ko'rinadi. Baseline boshqa joyda, faqat o'qiladigan yoki imzolangan holda saqlanadi."
  - q: "inotify asosidagi kuzatuvchi `IN_Q_OVERFLOW` hodisasini oldi. To'g'ri xulosa?"
    options:
      - "Hamma o'zgarish yozilgan: bu hodisa faqat navbat hajmi haqida ma'lumot beradi"
      - "Hodisalar yo'qolgan bo'lishi mumkin: kuzatilgan yo'llar to'liq qayta skanerlanadi"
      - "Fayl tizimi buzilgan: avval diskni tekshirib, keyingina kuzatuvni qayta yoqish kerak"
      - "Tashlangan hodisalar navbat bo'shagach o'zi qayta yuboriladi, shuning uchun kutiladi"
    answer: 1
    explain: "Navbat to'lsa hodisalar tashlanadi. Real vaqtli kuzatuv davriy to'liq taqqoslash bilan qo'llab-quvvatlanadi."
  - q: "`sha256` digesti bilan raqamli imzoning farqi nima?"
    options:
      - "Digest faylni kalit bilan shifrlaydi, imzo esa uni shifrsiz holda solishtiradi"
      - "Imzo fayl mazmunini shifrlab yashiradi, digest esa faqat o'zgarishni ko'rsatadi"
      - "Digestni faqat fayl egasi hisoblay oladi, imzoni esa istalgan kishi qo'ya oladi"
      - "Digest mazmunni solishtiradi, imzo esa uni maxfiy kalit egasiga bog'laydi"
    answer: 3
    explain: "Digestni har kim hisoblay oladi. Imzo kalit egasi tasdiqlaganini ko'rsatadi, lekin imzolangan dastur yaxshi niyatli ekanini kafolatlamaydi."
task:
  title: "FIM hisoboti: avval baseline, keyin farq"
  prompt: |
    `fimReport(input)` funksiyasini yozing. `input`: `base` (baseline snapshot), `mac` (baseline muhri), `key`, `current` (hozirgi snapshot) va `windows` (tasdiqlangan oynalar).

    Qaytaradi `{ status, paths }`:
    - muhr mos kelmasa: `status` qiymati `"baseline-ishonchsiz"`, `paths` bo'sh;
    - aks holda `/var/log/**` ni hisobga olmay taqqoslang. Tekshirilishi kerak bo'lgan yo'llar: tasdiqlanmagan har o'zgarish va oynaga tushsa ham `change` qiymati `"meta"` bo'lgan har o'zgarish;
    - yo'llar alifbo tartibida; ro'yxat bo'sh bo'lsa `status` `"toza"`, aks holda `"tekshirish"`.

    Starter muhrni tekshirmaydi va tasdiqlangan o'zgarishni ham qaytaradi.
  lang: ts
  starter: |
    type Input = {
      base: ReturnType<typeof soc.host.snapshot>;
      current: ReturnType<typeof soc.host.snapshot>;
      mac: string;
      key: string;
      windows: { ticket: string; from: string; to: string; paths: string[] }[];
    };

    function fimReport(input: Input): { status: string; paths: string[] } {
      // TODO: muhr, oyna, ignore va meta o'zgarishlarini hisobga oling
      const paths = soc.host.compare(input.base, input.current).map((c) => c.path);
      return { status: paths.length ? "tekshirish" : "toza", paths };
    }

    const f = soc.host.sampleFiles();
    const base = soc.host.snapshot(f.before);
    console.log(fimReport({ base, current: soc.host.snapshot(f.after), mac: soc.host.seal(base, "k1"), key: "k1", windows: f.windows }));
  solution: |
    type Input = {
      base: ReturnType<typeof soc.host.snapshot>;
      current: ReturnType<typeof soc.host.snapshot>;
      mac: string;
      key: string;
      windows: { ticket: string; from: string; to: string; paths: string[] }[];
    };

    function fimReport(input: Input): { status: string; paths: string[] } {
      if (!soc.host.verifySeal(input.base, input.key, input.mac)) return { status: "baseline-ishonchsiz", paths: [] };
      const paths = soc.host
        .compare(input.base, input.current, { windows: input.windows, ignore: ["/var/log/**"] })
        .filter((c) => !c.approved || c.change === "meta")
        .map((c) => c.path)
        .sort();
      return { status: paths.length ? "tekshirish" : "toza", paths };
    }

    const f = soc.host.sampleFiles();
    const base = soc.host.snapshot(f.before);
    console.log(fimReport({ base, current: soc.host.snapshot(f.after), mac: soc.host.seal(base, "k1"), key: "k1", windows: f.windows }));
  solutionNotes: |
    - Muhr birinchi tekshiriladi: buzilgan baseline bilan olingan "farq yo'q" hech narsani isbotlamaydi.
    - `meta` o'zgarishi oynaga qarab yopilmaydi, chunki chmod mtime'ni yangilamaydi va eski mtime tasodifan oynaga tushishi mumkin.
    - `ignore` ro'yxati ko'r joy: unga faqat boshqa nazorat (masalan log butunligi, 20-dars) qamraydigan yo'llar kiradi.
    - Model kaliti kod ichida; real tizimda kalit kuzatilayotgan hostda turmaydi.
  checklist:
    - "muhr mos kelmasa taqqoslash natijasi berilmaydi"
    - "tasdiqlangan mazmun o'zgarishi ro'yxatga kirmaydi"
    - "meta o'zgarishi oynaga tushsa ham qoladi"
    - "/var/log shovqini chiqarilgan, ro'yxat tartiblangan"
---

## Muammo

Ertalab Avtopark MChJ tahlilchisi ikki xil xabar oladi. Birinchisi: `app01` da API binari o'zgargan. Ikkinchisi: shu kecha `sshd_config` da parol bilan kirish yoqilib qolgan. Birinchisi kechki deploy. Ikkinchisini esa hech kim so'ramagan. Ikkala holat ham "fayl o'zgardi" degan bitta gapga sig'adi, shuning uchun savol "o'zgardimi" emas, "kutilganmidi" bo'lishi kerak.

Uchinchi holat yanada noqulay: serverdagi tizim dasturining mazmuni bir xil, lekin ruxsatlariga setuid biti qo'shilgan. Faqat mazmunni solishtiradigan tekshiruv buni ko'rmaydi. Oxirgi o'zgarish vaqti (mtime) ham eskiligicha turadi.

Bu darsda o'zgarishni qanday o'lchash, o'lchovni qanday himoya qilish va natijani qanday o'qishni ko'ramiz.

## Asosiy g'oya

### Butunlik va hash

**Butunlik** (integrity): axborot va tizim faqat ruxsat etilgan yo'l bilan o'zgaradi. Buni tekshirishning eng oddiy usuli **hash** (digest): ixtiyoriy uzunlikdagi ma'lumotdan qat'iy uzunlikdagi qiymat. FIPS 180-4 SHA oilasini belgilaydi; uning xavfsiz deyilishi sababi berilgan digestga mos xabar topish va bir xil digestli ikki xabar topish hisoblash jihatidan amalga oshmas bo'lishidir. Bitta bayt o'zgarsa, digest butunlay boshqacha chiqadi.

Hash uch narsani **bermaydi**: kim o'zgartirgani, qachon o'zgartirgani va o'zgarish zararli yoki yo'qligi. Undan tashqari hash kalitsiz hisoblanadi: faylni almashtira olgan kishi hash'ni ham qayta hisoblay oladi.

### FIM

**File integrity monitoring** (FIM): muhim fayllarning ma'lum yaxshi holatini (**baseline**) yozib olib, keyingi holatni u bilan solishtirish va farqlarni ko'rsatish. NIST SP 800-53 ning SI-7 nazorati ruxsatsiz o'zgarishni aniqlaydigan butunlik vositalarini ishlatishni va aniqlanganda bajariladigan amallarni oldindan belgilashni talab qiladi. Ikkinchi yarmi muhim: farqni hech kim ko'rmasa, vosita bor, nazorat yo'q.

### Hash, HMAC va imzo

| Vosita | Kim yaratadi | Kim tekshiradi | Nimani beradi |
|---|---|---|---|
| Hash (digest) | Har kim | Har kim | Mazmun bir xilmi |
| HMAC | Maxfiy kalit egasi | Shu kalitga ega tomon | Mazmun va kalit egasidan kelganlik |
| Raqamli imzo | Maxfiy kalit egasi | Ochiq kalit bilan har kim | Mazmun va imzolovchi identifikatori |

FIPS 180-4 hash algoritmlari odatda boshqa kriptografik algoritmlar, masalan raqamli imzo va HMAC bilan birga ishlatilishini aytadi. Dasturiy ta'minotda imzo "bu binarni ishlab chiqaruvchi chiqargan va keyin o'zgartirilmagan" degan dalil beradi. U "dastur xavfsiz" degan dalil emas: imzo kalitining o'g'irlanishi yoki imzolangan dasturning o'zidagi zaiflik mumkin.

## Chuqurroq: nimani, qachon va qanday

### Faqat mazmun emas

AIDE (Advanced Intrusion Detection Environment) konfiguratsiyadagi qoidalardan fayllar bazasini yaratadi (`--init`), keyin uni joriy holat bilan solishtiradi (`--check`). Har qoidada qaysi atribut tekshirilishi tanlanadi: fayl turi, ruxsatlar, inode, `uid`, `gid`, o'lcham, mtime, ctime, ACL va xattr, bir nechta digest algoritmi. Shuning uchun baseline "hash ro'yxati" emas, "atributlar ro'yxati" bo'lishi kerak.

Vaqtlar haqida aniqlik. Linux `inode(7)` bo'yicha mtime mazmun o'zgarganda yangilanadi; egalik, guruh va mode o'zgarishi uni yangilamaydi, ctime esa yangilanadi. `utime` chaqiruvi mtime'ni ixtiyoriy qiymatga qo'yishi mumkin. Demak mtime ish vaqtini aniqlashda qo'llanma, dalil emas.

`aide --check` chiqish kodi ham ma'no beradi: 1 yangi fayl, 2 o'chirilgan, 4 o'zgargan, ular qo'shiladi (masalan 5 yangi va o'zgargan fayl bor). 14 va undan yuqori kodlar xato, ya'ni "farq yo'q" emas. Avtomatlashtirishda xato kodini muvaffaqiyat deb o'qish FIM'ni jim o'chirib qo'yadi.

```bash
sudo aide --check
echo "chiqish kodi: $?"
```

Aniq konfiguratsiya va baza yo'li distributivga bog'liq; `aide --version` dagi qiymatlar va `aide.conf` dagi `database_in` ni tekshiring.

### Davriy skaner va real vaqt

Davriy taqqoslash (soatiga yoki kuniga bir marta) sodda va to'liq, lekin ikki skaner orasidagi o'zgarish keyin qaytarilsa, ko'rinmaydi. Linux'dagi `inotify` hodisani darhol beradi, ammo man sahifasi uning cheklovlarini ochiq sanaydi:

- hodisani qaysi foydalanuvchi yoki process keltirib chiqargani haqida ma'lumot yo'q;
- papka kuzatuvi rekursiv emas, ichki papkalarga alohida kuzatuv kerak;
- navbat to'lsa `IN_Q_OVERFLOW` keladi va hodisalar yo'qoladi;
- tarmoq fayl tizimidagi boshqa mashina o'zgarishlari va `mmap` orqali yozish ko'rinmaydi.

Shuning uchun amalda ikkalasi birga ishlatiladi: real vaqtli hodisa tez signal beradi, davriy taqqoslash o'tib ketganini ushlaydi. Muallifni bilish uchun `auditd` qoidasi (Linux kursi) yoki EDR jarayon hodisasi kerak (52-53 darslar).

### Qaysi yo'llar

Hamma faylni kuzatish shovqin bilan tugaydi. Boshlang'ich ro'yxat:

| Yo'l | Nega |
|---|---|
| `/etc/ssh/`, `/etc/sudoers`, `/etc/sudoers.d/`, `/etc/passwd` | Kim va qanday kira olishi |
| `/etc/cron.d/`, `/etc/systemd/system/` | Avtomatik ishga tushish (54-dars) |
| `/usr/bin/`, `/usr/sbin/` | Tizim binarlari (paket yangilanishi bilan solishtiring) |
| Ilova binari va sozlamasi | Deploy tiketi bilan solishtiriladi |

Log, kesh va vaqtinchalik papkalar doim o'zgaradi; ularni mazmun bo'yicha kuzatish ma'nosiz. Loglar uchun alohida butunlik choralari bor (20-dars). `ignore` ro'yxati har doim ko'r joy, egasi va sababi yozilsin.

### O'zgarish oynasi va taqqoslash manbasi

Rejali o'zgarishlarni tiket, vaqt oralig'i va yo'l bilan bog'lash shovqinni keskin kamaytiradi. Undan kuchliroq usul: kutilgan qiymatni oldindan bilish. Deploy pipeline artefakt digestini e'lon qiladi, paket boshqaruvchisi o'z fayllarining ma'lumotini saqlaydi. "Hozirgi hash kutilgan artefakt hashiga teng" degan tekshiruv "vaqt oynaga tushdi" degandan ancha ishonchli.

```mermaid
flowchart LR
  A["Baseline: atribut va digest"] --> B["Taqqoslash"]
  C["Joriy holat"] --> B
  B -->|"farq"| D{"Tiket, oyna yoki kutilgan artefakt bilan mosmi"}
  D -->|"ha, metama'lumot o'zgarmagan"| E["Yopiladi, baseline yangilanadi"]
  D -->|"yo'q"| F["Tergov: kim, qachon, nega"]
```

### Baseline himoyasi

Baseline kuzatilayotgan hostda va yozsa bo'ladigan joyda tursa, host egallangan holatda unga ishonib bo'lmaydi. Uch chora: bazani boshqa mashinada yoki faqat o'qiladigan vositada saqlash, uni imzolash yoki HMAC bilan muhrlash (kalit hostda emas), va tekshiruvni hostdan tashqaridan qilish. Baseline yangilanishi ham o'zgarish: kim, qachon va qaysi tiket bilan yangilagani yoziladi.

### Farq kelganda: besh savol

FIM alerti "fayl o'zgardi" deydi, qolganini tahlilchi to'ldiradi:

1. **Aynan nima o'zgardi?** Mazmun, ruxsat, egalik yoki yangi fayl. Sozlama fayli bo'lsa, qatorlar farqi (diff) ko'riladi, faqat digest emas. Diff uchun matn nusxasi kerak, unda parol yoki token bo'lishi mumkin: kirishni cheklang.
2. **Kim va qaysi process?** `auditd` yozuvi, `sudo` logi yoki EDR jarayon hodisasi. Shu manba yo'q bo'lsa, "aniqlanmadi" deb yoziladi.
3. **Rejali ishga mosmi?** Tiket, deploy jurnali, paket yangilanishi vaqti.
4. **Ta'siri nima?** Kirish (SSH, sudo), avtomatik ishga tushish (cron, systemd), ilova kodi yoki shunchaki ma'lumot.
5. **Boshqa hostlarda ham bormi?** Bir xil digest yoki bir xil o'zgarish bir nechta serverda bo'lsa, masala bitta mashina emas.

Alert izohiga qisqa yozuv (o'quv misoli):

```text
Yo'l: /etc/ssh/sshd_config (content)
Vaqt: 2026-03-03 21:40 UTC (mtime), tiket yo'q
Diff: PasswordAuthentication no > yes
Muallif: auditd yozuvi qidirilmoqda
Qaror: eskalatsiya; xizmat qayta o'qiganmi tekshirilsin, hozircha qaytarilmaydi
```

Sozlamani darhol qaytarish vasvasasi bor. Avval dalil (fayl nusxasi, atributlar, jarayon yozuvi) saqlanadi, keyin qaytarish yoki cheklash qarori qabul qilinadi (containment 9-modulda).

### Deploy bilan birga yashash

Tez-tez deploy qilinadigan serverda FIM eng ko'p shu yerda buziladi: har relizdan keyin o'nlab farq chiqadi, jamoa ularni o'ylamay "qabul qiladi" va baseline yangilanadi. Shu odat hujumchi o'zgarishini ham qabul qildiradi. Ishlaydigan tartib: pipeline qaysi fayl va qaysi digest chiqishini oldindan e'lon qiladi, FIM faqat mos kelmaganini ko'rsatadi, baseline esa faqat mos kelgan o'zgarish bilan yangilanadi. Qo'lda "hammasini qabul qilish" tugmasi (AIDE'da `--update` natijasini o'ylamay yangi baza qilish) alohida tasdiq talab qiladi.

## Misol: to'rt o'zgarishni ajratish

> **Ta'lim maqsadida.** Ruxsatsiz sozlama o'zgarishi izi bu yerda faqat sintetik fayl mazmunlari sifatida berilgan. Axborotni ruxsatsiz o'zgartirish Jinoyat kodeksining 278-4-moddasi (Kompyuter axborotini modifikatsiyalashtirish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

`soc.host.sampleFiles` baseline va keyingi holatni hamda bitta tasdiqlangan oynani beradi. Avval istisnosiz, keyin log papkasini chiqarib taqqoslaymiz.

```soc run
const h = soc.host;
const f = h.sampleFiles();
const before = h.snapshot(f.before), after = h.snapshot(f.after);
const all = h.compare(before, after);
const clean = h.compare(before, after, { windows: f.windows, ignore: ["/var/log/**"] });
console.log(`istisnosiz farq: ${all.length}, /var/log chiqarib tashlangach: ${clean.length}`);
soc.table(clean.map((c) => ({ ...c, approved: c.approved ?? "-", mode: `${before[c.path]?.mode ?? "-"} > ${after[c.path].mode}`, mtime: after[c.path].mtime.slice(5, 16) })), ["path", "change", "mode", "mtime", "approved"]);
```

```text
istisnosiz farq: 5, /var/log chiqarib tashlangach: 4
 path                  | change  | mode        | mtime       | approved
-----------------------+---------+-------------+-------------+----------
 /etc/cron.d/sys-check | added   | - > 0644    | 03-03T21:42 | -
 /etc/ssh/sshd_config  | content | 0644 > 0644 | 03-03T21:40 | -
 /srv/app/bin/api      | content | 0755 > 0755 | 03-03T17:10 | CHG-118
 /usr/bin/ss           | meta    | 0755 > 4755 | 03-01T00:00 | -
```

To'rt satr to'rt xil o'qiladi. API binari 17:10 da o'zgargan, `CHG-118` oynasi ichida: kutilgan, lekin artefakt digesti bilan tasdiqlash yaxshiroq. `sshd_config` va yangi `cron.d` fayli 21:40-21:42 da, tiketsiz va ikkalasi ham kirish yoki avtomatik ishga tushishga tegadi: ustuvor tergov. `ss` ning mazmuni o'zgarmagan, mtime 1-martdagi qiymatda, faqat setuid biti qo'shilgan. Bu farqni mtime bo'yicha qidirganingizda topmasdingiz.

Bu model ikki joyda soddalashtirilgan. Oyna faqat fayl mtime'ini tekshiradi, `meta` o'zgarishida esa mtime o'zgarmaydi: real vositada ctime va audit yozuvi ko'riladi. Baseline ham hostdan alohida olingan deb faraz qilinadi.

### Muhr: baseline almashtirilganini sezish

```soc run
const h = soc.host;
const f = h.sampleFiles();
const base = h.snapshot(f.before);
const key = "oquv-kaliti-faqat-model";
const mac = h.seal(base, key);
const short = (s: string) => s.slice(0, 16);
console.log("muhr to'g'ri:", h.verifySeal(base, key, mac));
const changed = h.snapshot({ ...f.before, "/etc/ssh/sshd_config": { content: "PasswordAuthentication yes\n" } });
console.log("sshd_config sha256:", short(base["/etc/ssh/sshd_config"].sha256), "->", short(changed["/etc/ssh/sshd_config"].sha256));
console.log("baseline qayta yozildi, eski muhr:", h.verifySeal(changed, key, mac));
console.log("boshqa kalit bilan:", h.verifySeal(base, "boshqa-kalit", mac));
```

```text
muhr to'g'ri: true
sshd_config sha256: 474ef6932d6b998e -> 6bf43c7543d384fe
baseline qayta yozildi, eski muhr: false
boshqa kalit bilan: false
```

Bir qator o'zgardi, digest butunlay boshqa. Qayta yozilgan baseline o'z-o'zicha to'g'ri ko'rinadi, faqat muhr mos kelmaydi. `seal` HMAC-SHA256 modeli: haqiqiy raqamli imzo asimmetrik kalitlar bilan ishlaydi, shunda tekshiruvchi mashinada maxfiy kalit bo'lishi shart emas.

### Mashq: FIM hisoboti

Avval baseline ishonchliligini tekshiring, keyin tekshirilishi kerak bo'lgan yo'llarni qaytaring.

```soc run
type Input = {
  base: ReturnType<typeof soc.host.snapshot>;
  current: ReturnType<typeof soc.host.snapshot>;
  mac: string;
  key: string;
  windows: { ticket: string; from: string; to: string; paths: string[] }[];
};

function fimReport(input: Input): { status: string; paths: string[] } {
  // TODO: muhr, oyna, ignore va meta o'zgarishlarini hisobga oling
  const paths = soc.host.compare(input.base, input.current).map((c) => c.path);
  return { status: paths.length ? "tekshirish" : "toza", paths };
}

const f = soc.host.sampleFiles();
const base = soc.host.snapshot(f.before);
console.log(fimReport({ base, current: soc.host.snapshot(f.after), mac: soc.host.seal(base, "k1"), key: "k1", windows: f.windows }));
```

```soc test
const s = soc.host.sampleFiles();
const b = soc.host.snapshot(s.before), a = soc.host.snapshot(s.after);
const run = (current = a, mac = soc.host.seal(b, "k1"), windows = s.windows) => fimReport({ base: b, current, mac, key: "k1", windows });
check("laboratoriya holati: uch yo'l", () => run().paths.join() === "/etc/cron.d/sys-check,/etc/ssh/sshd_config,/usr/bin/ss");
check("buzilgan muhrda natija berilmaydi", () => run(a, "0".repeat(64)).status === "baseline-ishonchsiz" && run(a, "0".repeat(64)).paths.length === 0);
check("o'zgarishsiz holat toza", () => run(b).status === "toza");
check("faqat tasdiqlangan deploy bo'lsa toza", () => run(soc.host.snapshot({ ...s.before, "/srv/app/bin/api": s.after["/srv/app/bin/api"] })).status === "toza");
const w = [{ ticket: "CHG-9", from: "2026-02-28T00:00:00Z", to: "2026-03-02T00:00:00Z", paths: ["/usr/**"] }];
check("meta o'zgarishi oynaga tushsa ham qoladi", () => run(a, undefined, w).paths.includes("/usr/bin/ss"));
```

## Qachon qo'llamaslik kerak

**Hamma faylni kuzatmang.** Paket yangilanishi minglab faylni o'zgartiradi. Tahlilchi shu shovqinni ko'rib chiqa olmasa, FIM ham o'qilmaydi. Muhim yo'llardan boshlang va o'zgarishni tushuntiradigan manbani ulang.

**Faqat hash'ga tayanmang.** Ruxsatlar, egalik va yangi fayl ham muhim. Faqat mazmun tekshiruvi setuid holatini o'tkazib yuboradi.

**Konteynerda klassik FIM har doim o'rinli emas.** Qisqa yashaydigan konteynerda o'zgarishni ko'rishdan ko'ra, image'ni imzolash, faqat o'qiladigan fayl tizimi va ish vaqtidagi aniqlash foydaliroq bo'lishi mumkin (71-dars).

**Imzoni xavfsizlik kafolati deb o'qimang.** U kelib chiqishni va o'zgarmaganlikni bog'laydi, niyatni emas.

**Alert'ga javob tartibi bo'lmasa yoqmang.** O'qilmaydigan farqlar ro'yxati yolg'on xotirjamlik beradi.

## Amalda nima qilish kerak

- Har server turi uchun kuzatiladigan yo'llar, tekshiriladigan atributlar va istisnolar ro'yxatini egasi bilan yozing.
- Baseline'ni host tashqarisida yoki imzolangan holda saqlang; yangilashni tiket bilan qiling.
- Real vaqtli kuzatuv bo'lsa ham davriy to'liq taqqoslashni qoldiring; navbat to'lishini va skaner xatosini alert qiling.
- Deploy pipeline artefakt digestini yozsin, FIM farqi shu bilan solishtirilsin.
- Har farq uchun yozing: yo'l, o'zgarish turi, eski va yangi atribut, mos tiket yoki yo'q, kim va qaysi manba bilan aniqlandi.
- Kirish va avtomatik ishga tushishga tegadigan yo'llardagi tasdiqlanmagan o'zgarishni eskalatsiya qiling (54-55 darslardagi persistence inventari bilan bog'lang).

## Xulosa

- Hash mazmun farqini beradi; muallif, vaqt va niyatni emas.
- Baseline atributlardan iborat va o'zi himoyalanishi kerak: hash'ni har kim qayta hisoblay oladi.
- mtime'ni soxtalashtirish mumkin va chmod uni yangilamaydi: oyna shovqinni kamaytiradi, isbot emas.
- Modelda besh farqdan to'rttasi qoldi, ulardan biri deploy, uchtasi tekshiruvga ketdi.
- Real vaqtli kuzatuv va davriy taqqoslash bir-birini qoplaydi. Keyingi darsda o'zgarishni aniqlashdan ruxsatsiz dasturni ishga tushirmaslikka o'tamiz.
