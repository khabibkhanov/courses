---
n: 75
slug: linux-patch-holati
title: "Linux: kernel va paket versiyalari, patch holati"
summary: "Hostda patch holati auditi: o'rnatilgan, ombordagi va haqiqatan ishlayotgan versiya farqi, distributiv backport'i, Ubuntu CVE holatlari, qayta yuklash va servis restart'i, Universe paketlarining qo'llab-quvvatlash chegarasi. Laboratoriyada app01 versiya auditi, patch retest'i va to'rt holatli tasnif mashqi."
duration: 45
sources:
  - id: ubuntu-usn
    note: "USN-6859-1 (openssh, 24.04 uchun 1:9.6p1-3ubuntu13.3) va USN-7604-1 (sudo, 24.04 uchun 1.9.15p5-3ubuntu5.24.04.1)"
  - id: ubuntu-cve-tracker
    note: "Paket holatlari: needs evaluation, not affected, vulnerable, deferred, fixed, ignored, not in release"
  - id: deb-version
    note: "Versiya tuzilishi: epoch, upstream_version, debian_revision va taqqoslash tartibi"
  - id: nist-800-40r4
    note: "Patch boshqaruvi rejalashtirish: aktiv inventari, risk javoblari va tekshirish (34-darsda batafsil)"
quiz:
  - q: "`ssh` banner'i `OpenSSH_9.6p1 Ubuntu-3ubuntu13.5` ko'rsatyapti. CVE-2024-6387 ni eski upstream versiyasiga qarab `zaif` deb yozish to'g'rimi?"
    options:
      - "Ha: 9.6p1 upstream bo'yicha zaif oraliqda, distributiv raqami buni o'zgartirmaydi"
      - "Ha: banner ishlayotgan jarayondan kelgani uchun paket versiyasidan ishonchliroq"
      - "Yo'q: distributiv backport qiladi, 24.04 da 1:9.6p1-3ubuntu13.3 dan tuzatilgan"
      - "Yo'q: bu CVE Ubuntu paketlariga umuman ta'sir qilmaydi, banner'ni tekshirish shart emas"
    answer: 2
    explain: "Upstream raqami o'zgarmaydi, tuzatish distributiv revision'ida keladi. 13.5 > 13.3, demak bu paket tuzatilgan. Banner asosidagi hukm false positive beradi."
  - q: "`dpkg` yangi kernel o'rnatilganini ko'rsatadi, `uname -r` esa eski versiyani. Audit xulosasi?"
    options:
      - "Tuzatilgan: paket diskda o'rnatilgan, kernel esa darhol yangilanadi"
      - "Hali kuchga kirmagan: qayta yuklash yoki tasdiqlangan Livepatch kerak"
      - "`uname -r` keshlangan eski qiymatni ko'rsatyapti, `dpkg` ga ishonish kerak"
      - "Paket buzuq o'rnatilgan: uni o'chirib, eski kernelda qolish kerak"
    answer: 1
    explain: "Diskdagi paket va xotirada ishlayotgan kernel alohida narsalar. Qayta yuklanmaguncha eski kod ishlaydi. Xuddi shunday, yangilangan kutubxonani eski jarayonlar restart'gacha ushlab turadi."
  - q: "Ombor `nodejs` uchun yangilanish taklif qilmayapti. Bu nimani anglatadi?"
    options:
      - "Paket xavfsiz va to'liq qo'llab-quvvatlanadi, aks holda ombor yangilash taklif qilardi"
      - "Omborda yangiroq versiya yo'q xolos; komponent va upstream qo'llovi alohida tekshiriladi"
      - "Paket zaifligi tasdiqlangan: ombor uni tuzatishdan bosh tortganini shu bilan bildiradi"
      - "Server yangilanishni rad etgan: `apt` sozlamasida paket majburan ushlab turilgan bo'ladi"
    answer: 1
    explain: "Ubuntu LTS standart xavfsizlik ta'minoti Main omboridagi paketlarga beriladi. 24.04 da `nodejs` Universe'da. Node.js 18 upstream qo'llab-quvvatlashi 2025-04-30 da tugagan. 'Yangilanish yo'q' xavfsizlik dalili emas."
  - q: "Ubuntu CVE sahifasida paket holati `deferred` yozilgan. Bu nima degani?"
    options:
      - "Paket ta'sirlanmagan: CVE shu Ubuntu versiyasiga tegishli emas"
      - "Tuzatish chiqqan va serverda avtomatik o'rnatilishi navbatda turibdi"
      - "Paket ta'sirlangan, tuzatish kechiktirilgan: risk javobi kerak"
      - "CVE bekor qilingan: vendor uni zaiflik emas deb qayta baholagan"
    answer: 2
    explain: "Deferred holatda zaiflik bor, lekin tuzatish keyinga qoldirilgan. Hisobotda bu ochiq risk: nazorat, muddat va egasi yoziladi (34-dars)."
  - q: "Auditda paket versiyasi zaif chiqdi, lekin pentester uni ekspluatatsiya qilmadi. Hisobotda qanday yoziladi?"
    options:
      - "Topilma yozilmaydi: ekspluatatsiya bo'lmasa, zaiflik borligi isbotlanmagan"
      - "\"Root olindi\" deb yoziladi: versiya zaif bo'lsa, natija kafolatlangan"
      - "Aniqlash usuli (paket versiyasi), vendor e'loni va sinalmagani ochiq yoziladi"
      - "Versiya va usulsiz, faqat CVSS balli va CVE raqami bilan qisqa yoziladi"
    answer: 2
    explain: "Kernel va sudo kabi komponentlarda ekspluatatsiya sinovi xavfli va ko'pincha keraksiz. Versiyaga asoslangan topilma to'g'ri, faqat dalil turi ochiq yoziladi."
task:
  title: "Hostdagi paket holatini tasniflash"
  prompt: |
    `status(item)` funksiyasini yozing. `item`: `{ installed, fixed, running, component }`.

    - `installed` versiyasi `fixed` dan kichik bo'lsa (`pt.version.dpkg`): `"yangilash"`
    - aks holda `running` `installed` dan farq qilsa: `"restart"` (tuzatish diskda, lekin kuchda emas)
    - aks holda `component` `"universe"` bo'lsa: `"qamrovni tekshirish"`
    - aks holda: `"joriy"`
  lang: ts
  starter: |
    type Item = { installed: string; fixed: string; running: string; component: "main" | "universe" };

    function status(item: Item): "yangilash" | "restart" | "qamrovni tekshirish" | "joriy" {
      // TODO: versiya taqqoslash, ishlayotgan versiya va komponent
      return item.installed === item.fixed ? "joriy" : "yangilash";
    }

    console.log(status({ installed: "6.8.0-90", fixed: "6.8.0-90", running: "6.8.0-45", component: "main" }));
  solution: |
    type Item = { installed: string; fixed: string; running: string; component: "main" | "universe" };

    function status(item: Item): "yangilash" | "restart" | "qamrovni tekshirish" | "joriy" {
      if (pt.version.dpkg(item.installed, item.fixed) < 0) return "yangilash";
      if (item.running !== item.installed) return "restart";
      return item.component === "universe" ? "qamrovni tekshirish" : "joriy";
    }

    console.log(status({ installed: "6.8.0-90", fixed: "6.8.0-90", running: "6.8.0-45", component: "main" }));
  solutionNotes: |
    - Versiyani satr tengligi bilan emas, dpkg taqqoslashi bilan solishtiring: `fixed` dan yangi versiya ham tuzatilgan.
    - Tartib muhim: avval yangilash, keyin kuchga kirish.
    - Universe natijasi "zaif" degani emas, qo'shimcha tekshiruv kerak degani.
    - Real tizimda `running` kernel uchun `uname -r`, jarayonlar uchun xotiradagi kutubxona tekshiruvidan olinadi.
  checklist:
    - "dpkg taqqoslash ishlatilgan"
    - "fixed dan yangi versiya yangilash emas"
    - "ishlayotgan eski versiya restart"
    - "universe alohida belgilanadi"
---

## Muammo

Mijoz administratori aytadi: "Server'da `unattended-upgrades` yoqilgan, hammasi yangi." Audit boshqa rasm ko'rsatadi: uch paketda xavfsizlik yangilanishi kutmoqda, kernel yangilangan bo'lsa-da server oylab qayta yuklanmagan, skaner esa to'liq tuzatilgan `openssh` ni "zaif" deb belgilagan. Uchala holat ham bitta chalkashlikdan: "versiya" deganda uch xil narsa nazarda tutiladi.

34-darsda patch boshqaruvini jarayon sifatida ko'rdik: inventar, risk javobi, muddat, istisno. Bu darsda pentester yoki auditor bitta host ustida turib savol beradi: **hozir xotirada qaysi kod ishlayapti va u tuzatilganmi?** Paket menejeri Linux kursining 16-darsida.

## Asosiy g'oya

Har komponent uchun uch qiymat alohida o'lchanadi:

| Qiymat | Qayerdan | Nimani bildiradi |
|---|---|---|
| Ombordagi versiya | `apt-cache policy` | yangilanish mavjudmi |
| O'rnatilgan versiya | `dpkg-query` | diskda nima bor |
| Ishlayotgan versiya | `uname -r`, jarayon va uning kutubxonalari | hozir qaysi kod bajarilyapti |

To'rtinchi qiymat tashqaridan keladi: **tuzatilgan versiya**, uni distributiv xavfsizlik e'loni (Ubuntu'da USN) beradi. Zaiflik hukmi upstream raqami yoki banner bilan emas, o'rnatilgan paket versiyasini shu tuzatilgan versiya bilan solishtirib chiqariladi.

Imtiyoz nuqtai nazaridan bu modulning "zaiflik" qismi: ATT&CK `T1068` yuqori huquqli komponentdagi xatodan foydalanib huquqni oshirishni anglatadi. Auditor uni ekspluatatsiya qilmaydi, versiya holatini hujjatlaydi.

## Chuqurroq: backport, holatlar va kuchga kirish

### Backport

Distributiv barqaror relizda yangi upstream versiyasiga o'tmasdan, faqat tuzatishni eski versiyaga ko'chiradi. Debian versiyasi `[epoch:]upstream_version[-debian_revision]` ko'rinishida va tuzatish odatda oxirgi qismda ko'rinadi:

| Paket (24.04) | E'londagi tuzatilgan versiya | Manba |
|---|---|---|
| `openssh-server` | `1:9.6p1-3ubuntu13.3` | USN-6859-1 (CVE-2024-6387) |
| `sudo` | `1.9.15p5-3ubuntu5.24.04.1` | USN-7604-1 (CVE-2025-32463 va boshqalar) |

Taqqoslash qoidalarini 29-darsda ko'rdik: satr tartibi bilan solishtirish xato beradi.

### Ubuntu CVE holatlari

CVE sahifasida har reliz va paket uchun holat turadi: baholash kerak (needs evaluation), ta'sirlanmagan (not affected), zaif (vulnerable), tuzatish kechiktirilgan (deferred), tuzatilgan (fixed), e'tiborsiz qoldirilgan (ignored), relizda yo'q. `deferred` va `ignored` ochiq risk bo'lib qolishi mumkin: ular uchun qaror aktiv egasiniki.

### Qo'llab-quvvatlash chegarasi

Ubuntu LTS besh yillik standart xavfsizlik ta'minoti **Main** omboridagi paketlarga beriladi; kengroq qamrov Ubuntu Pro orqali. 24.04 da, masalan, `nodejs` paketi **Universe** komponentida va 18.19.1 versiyasiga asoslangan, Node.js 18 ning upstream qo'llab-quvvatlashi esa 2025-04-30 da tugagan. Shuning uchun "yangilanish yo'q" xulosasi faqat omborga tegishli. `pro security-status` o'rnatilgan paketlarni komponentlar bo'yicha ajratib ko'rsatadi. Tashqi omborlar va qo'lda o'rnatilgan binarlar (`/usr/local`) hech bir ro'yxatga kirmaydi va alohida inventar qilinadi.

### Kuchga kirish

- **Kernel**: yangi paket diskka yoziladi, eski kernel qayta yuklashgacha ishlaydi. Ubuntu `/var/run/reboot-required` faylini yaratadi. Livepatch ayrim kernel tuzatishlarini qayta yuklamasdan qo'llaydi, lekin hammasini emas: qamrovini alohida tasdiqlang.
- **Kutubxona** (masalan `openssl`): fayl almashgan, lekin ishlab turgan jarayon eski nusxani xotirada ushlab turadi. Servisni restart qilish kerak.
- **Servis binari**: restart'gacha eski jarayon ishlaydi.

Patch "o'rnatildi" holatidan "kuchda" holatiga o'tgani retest'da tasdiqlanadi.

### Versiyani qayerdan olish

Uchta manba bor va ishonchliligi har xil.

**Banner.** Tarmoqdan ko'rinadi, autentifikatsiya talab qilmaydi (22-dars). Distributiv revision'ini har doim ham bermaydi, o'zgartirilishi yoki yashirilishi mumkin. Bu faqat nomzod topilma.

**Paket bazasi.** Autentifikatsiyali skan yoki host auditi `dpkg` bazasidan aniq versiyani oladi. Bu ancha ishonchli, lekin baza faqat paket menejeri orqali o'rnatilganlarni biladi. Qo'lda yig'ilgan binar, `npm` bog'liqliklari, konteyner image ichidagi paketlar bu ro'yxatda yo'q.

**Ishlayotgan jarayon.** Kernel uchun `uname -r`. Servislar uchun jarayon qachon ishga tushgani paket yangilangan vaqt bilan solishtiriladi: jarayon eskiroq bo'lsa, u yangilanishdan oldingi kodni ushlab turgan bo'lishi mumkin.

### Ta'sirlanganlik faqat versiya emas

Zaif versiya o'rnatilgani ekspluatatsiya sharti bajarilganini bildirmaydi (29 va 35-darslar). `sudo` uchun sudoers sozlamasi, ma'lumotlar bazasi uchun kengaytma, kernel uchun yuklangan modul yoki sysctl qiymati ahamiyatli bo'lishi mumkin. Shart tekshirilsa, hisobot ikkalasini yozadi: paket zaif, shart bajarilgan yoki bajarilmagan. Shart bajarilmasa patch baribir rejaga kiradi, chunki sozlama ertaga o'zgarishi mumkin, lekin shoshilinchlik boshqa bo'ladi.

Imtiyozga oid zaifliklarda yana bir savol bor: ekspluatatsiya uchun lokal kirish kerakmi. Kerak bo'lsa, ko'p foydalanuvchili server, CI runner yoki begona kod bajaradigan host birinchi navbatda yangilanadi. Web ilova ortidagi server ham shu toifada: ilovadagi xato tashqi raqibga lokal kirish berishi mumkin.

### Qo'llab-quvvatlashi tugagan reliz

Reliz standart ta'minotdan chiqqan bo'lsa, omborda yangilanish ko'rinmasligi muammo yo'qligini emas, tuzatish chiqmayotganini bildirishi mumkin. Bu holda topilma bitta paket emas, butun host: relizni yangilash, kengaytirilgan ta'minot yoki izolyatsiya rejasi. Aktiv inventarida reliz va uning ta'minot muddati alohida ustun bo'lishi shu sababdan foydali.

### "Yangilanish yoqilgan" da'vosini tekshirish

`unattended-upgrades` o'rnatilgani yoki yoqilgani natija emas. Auditda to'rt narsa ko'riladi:

- qaysi omborlardan yangilanish olinadi: xavfsizlik ombori ro'yxatdami;
- oxirgi muvaffaqiyatli ishlash vaqti va xatolar: disk to'lishi, bog'liqlik ziddiyati yoki tarmoq cheklovi yangilanishni jimgina to'xtatib qo'yishi mumkin;
- ushlab turilgan paketlar (`apt-mark showhold`) va ularning sababi;
- qayta yuklash va restart siyosati: kim, qachon, qanday tasdiq bilan.

Ushlab turilgan paket ko'pincha eski mos kelmaslik muammosidan qolgan bo'ladi va hech kim uni qayta ko'rmaydi. Bunday paket xavfsizlik yangilanishini ham olmaydi. Hisobotda u istisno sifatida rasmiylashtirilishi yoki olib tashlanishi tavsiya qilinadi.

## Misol: app01 versiya auditi

> **Ta'lim maqsadida.** Server paketlari va qayta yuklash holatini hostdan o'qish faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda buni faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz o'qish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

### O'rnatilgan va mavjud versiya

```pt run
const lab = pt.lab();
const lx = lab.audit.linux("app01");
pt.table(lx.packages().map((p) => ({
  paket: p.name,
  "o'rnatilgan": p.installed,
  holat: p.installed === p.available ? "-" : p.security ? "xavfsizlik yangilanishi" : "yangilanish",
})));
```

```text
 paket               | o'rnatilgan         | holat
---------------------+---------------------+-------------------------
 linux-image-generic | 6.8.0-45            | xavfsizlik yangilanishi
 openssl             | 3.0.13-0ubuntu3.4   | xavfsizlik yangilanishi
 nodejs              | 18.19.1             | -
 curl                | 8.5.0-2ubuntu10.6   | -
 sudo                | 1.9.15p5-3ubuntu5   | xavfsizlik yangilanishi
 openssh-server      | 1:9.6p1-3ubuntu13.5 | -
```

Ombor versiyalari modelniki. `nodejs` qatoridagi `-` belgisiga aldanmang: yuqoridagi qo'llab-quvvatlash chegarasi aynan shunga tegishli.

### Banner va e'lon

```pt run
const lab = pt.lab();
const inv = lab.vuln.inventory("app01");
for (const [cve, pkg] of [["CVE-2024-6387", "openssh-server"], ["CVE-2025-32463", "sudo"]]) {
  const fixed = lab.vuln.advisory(cve).distroFixed["ubuntu-noble"].version;
  const have = inv.packages[pkg];
  console.log(cve, pkg, have, pt.version.dpkg(have, fixed) >= 0 ? "tuzatilgan" : "zaif");
}
```

```text
CVE-2024-6387 openssh-server 1:9.6p1-3ubuntu13.5 tuzatilgan
CVE-2025-32463 sudo 1.9.15p5-3ubuntu5 zaif
```

`openssh` upstream raqami bo'yicha eski ko'rinsa ham tuzatilgan. `sudo` esa e'londagi versiyadan past: bu lokal imtiyozga oid topilma, dalili paket versiyasi va USN.

### Kuchga kirganmi

```pt run
const lab = pt.lab();
const lx = lab.audit.linux("app01");
const oldin = lx.run({ categories: ["patch"] }).findings;
for (const f of oldin) console.log(f.severity, f.title);
lx.upgrade();
console.log("retest:", lx.run({ categories: ["patch"] }).findings.length);
for (const e of lab.eng.events({ source: "auth", kind: "config-audit" })) console.log(e.time, e.data.check);
```

```text
high o'rnatilmagan xavfsizlik yangilanishlari
medium qayta yuklash kutilmoqda
retest: 0
2026-03-02 09:02 PATCH
2026-03-02 09:04 PATCH
```

Modeldagi `upgrade()` paketlarni yangilaydi va qayta yuklashni ham bajaradi. Real serverda bular ikki alohida ish va ikkinchisi oyna talab qiladi.

Real hostda shu holatlarni o'qiydigan buyruqlar:

```bash
apt-cache policy sudo openssl            # o'rnatilgan va ombordagi versiya
dpkg-query -W -f='${Package} ${Version}\n' sudo openssh-server
apt-get changelog openssl | head -n 30   # backport qilingan CVE'lar
uname -r                                 # ishlayotgan kernel
cat /var/run/reboot-required.pkgs        # qayta yuklash sababi
pro security-status                      # paketlarning qo'llab-quvvatlash holati
```

### Mashq: paket holatini tasniflash

```pt run
type Item = { installed: string; fixed: string; running: string; component: "main" | "universe" };

function status(item: Item): "yangilash" | "restart" | "qamrovni tekshirish" | "joriy" {
  // TODO: versiya taqqoslash, ishlayotgan versiya va komponent
  return item.installed === item.fixed ? "joriy" : "yangilash";
}

console.log(status({ installed: "6.8.0-90", fixed: "6.8.0-90", running: "6.8.0-45", component: "main" }));
```

```pt test
const it = (installed: string, fixed: string, running = installed, component: "main" | "universe" = "main") => status({ installed, fixed, running, component });
check("eski paket yangilanadi", () => it("1.9.15p5-3ubuntu5", "1.9.15p5-3ubuntu5.24.04.1") === "yangilash");
check("yangiroq versiya tuzatilgan", () => it("1:9.6p1-3ubuntu13.5", "1:9.6p1-3ubuntu13.3") === "joriy");
check("eski kernel xotirada", () => it("6.8.0-90", "6.8.0-90", "6.8.0-45") === "restart");
check("universe alohida tekshiriladi", () => it("18.19.1", "18.19.1", "18.19.1", "universe") === "qamrovni tekshirish");
check("yangilash restart'dan oldin", () => it("3.0.13-0ubuntu3.4", "3.0.13-0ubuntu3.6", "3.0.13-0ubuntu3.2") === "yangilash");
```

### app01 natijasini yozish

Laboratoriyadagi natijadan hisobotga uchta alohida band chiqadi, chunki egasi va tuzatish yo'li har xil.

1. **Xavfsizlik yangilanishlari o'rnatilmagan** (`sudo`, `openssl`, kernel). Tuzatish: o'zgarishlar oynasida yangilash. `sudo` bandida USN va tuzatilgan versiya ko'rsatiladi. Model `openssl` va kernel versiyalari uchun aniq CVE bermaydi, shuning uchun ularga o'ylab CVE yozilmaydi.
2. **Qayta yuklash kutilmoqda.** Tuzatish: rejalashtirilgan restart. Retest: `uname -r` yangi versiyani ko'rsatishi va `reboot-required` faylining yo'qligi.
3. **Universe paketi `nodejs`.** Bu paket yangilanishi ro'yxatida yo'q, lekin versiya upstream qo'llab-quvvatlashidan chiqqan. Tavsiya: qo'llab-quvvatlanadigan Node.js versiyasiga o'tish yoki ta'minot manbasini hujjatlashtirish (Ubuntu Pro, ishonchli tashqi ombor). Bu aniq zaiflik da'vosi emas, ta'minot riski sifatida yoziladi.

Uchinchi band laboratoriya auditi chiqarmaydigan, lekin auditor qo'shishi kerak bo'lgan narsaning namunasi: vosita faqat o'ziga yozilgan savollarga javob beradi.

### Muddat va ustuvorlik

Uch band bir xil shoshilinch emas. Birinchi navbat: ekspluatatsiya qilinayotgani ma'lum (KEV) yoki ko'p akkaunt kiradigan serverdagi lokal imtiyoz zaifliklari. Keyin tashqaridan yetiladigan servislar kutubxonalari. Ta'minot riski loyiha rejasiga kiradi, lekin egasi va sanasi bilan. Har holda muddat aktiv egasi bilan kelishiladi, auditor uni o'zi tayinlamaydi (34-dars).

## Qachon qo'llamaslik kerak

- **Kernel yoki `sudo` zaifligini production'da sinab ko'rmang.** Bunday sinov tizimni to'xtatishi mumkin; paket versiyasi va vendor e'loni odatda yetarli dalil.
- **Audit paytida o'zingiz yangilamang.** `apt upgrade` yoki qayta yuklash mijozning o'zgarishlar jarayoni orqali, uning oynasida bajariladi.
- **Upstream CVE ro'yxatini paketga ko'chirmang.** Distributiv e'lonisiz "shu versiyada 40 ta CVE" degan hisobot false positive to'plami.
- **Bir hostdan butun park haqida xulosa chiqarmang.** Konteyner image'lari, golden image va qo'lda o'rnatilgan serverlar alohida tekshiriladi.
- **`apt` ro'yxati eskirgan bo'lishi mumkin.** Ombor indeksi qachon yangilanganini tekshirmasdan "yangilanish yo'q" demang.

## Himoyachi nuqtai nazaridan

**Qayd qilinadigan narsa.** `/var/log/apt/history.log` va `/var/log/dpkg.log` qaysi paket qachon o'zgarganini saqlaydi; qayta yuklash va ishlayotgan kernel versiyasi monitoringga chiqariladi. Skaner akkaunti bilan versiya yig'ish (32-dars) SOC'ga oldindan ma'lum bo'ladi.

**Jarayon.** Xavfsizlik yangilanishlari avtomatik, qayta yuklash siyosati aniq (avtomatik restart default holatda o'chirilgan, shuning uchun "yoqilgan `unattended-upgrades`" kernel tuzatilganini bildirmaydi). Har istisnoning egasi, kompensatsion nazorati va muddati bor. Muddat tanlashda KEV va prioritet 34 va 36-darslardagidek.

**Hisobotga.** Har topilmada: host, paket, o'rnatilgan va ishlayotgan versiya, tuzatilgan versiya va manba, aniqlash usuli, ekspluatatsiya sinalmagani va retest mezoni ("`dpkg` va `uname` qiymatlari e'londagidan past emas").

**Aniqlash.** Imtiyozga oid zaiflik yangilanmagan hostda ekspluatatsiya qilinsa, versiya ro'yxati buni ko'rsatmaydi. Shu sababli patch kutilayotgan davrda qo'shimcha kuzatuv foydali: servis akkauntidan kutilmagan `root` jarayoni, `sudo` xatolarining ko'payishi, kernel xabarlaridagi g'ayrioddiy qulashlar. Bular isbot emas, tekshirishni boshlash uchun signal. KEV ro'yxatidagi zaiflik uchun patch bilan birga oldin buzilganlik belgilarini ham qidiring.

## Xulosa

- Ombordagi, o'rnatilgan va ishlayotgan versiya uch xil qiymat.
- Zaiflik hukmi distributiv e'lonidagi tuzatilgan versiya bilan `dpkg` taqqoslashidan chiqadi.
- "Yangilanish yo'q" Universe va tashqi manbalar uchun xavfsizlik dalili emas.
- Patch qayta yuklash yoki restart'dan keyin kuchga kiradi va retest qilinadi.
- Versiyaga asoslangan topilma ekspluatatsiyasiz yoziladi, dalil turi ko'rsatiladi.
