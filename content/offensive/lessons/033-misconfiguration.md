---
n: 33
slug: misconfiguration
title: "Noto'g'ri konfiguratsiya: default sozlamalar, ochiq panellar va keraksiz xizmatlar"
summary: "CVE'siz topilmalar: parolsiz Redis, public community bilan SNMP, internetga ochiq admin panel, katalog ro'yxati va autentifikatsiyasiz Prometheus. Har biri uchun sabab, dalil, ta'sir va tuzatish; security baseline va konfiguratsiya drifti; laboratoriyada skan, ta'sirsiz tasdiqlash, telemetriya va konfiguratsiya auditi mashqi."
duration: 55
sources:
  - id: redis-security
    note: "Ishonchli mijozlar modeli, protected mode (3.2.0 dan), bind, ACL va requirepass, AUTH shifrlanmasligi"
  - id: rfc-3414
    note: "SNMPv3 User-based Security Model: xabarni o'zgartirish va o'zini boshqa deb ko'rsatishdan himoya, shifrlash (privacy) autentifikatsiyani talab qiladi"
  - id: nginx-autoindex
    note: "autoindex default off; http, server, location kontekstlari; slash bilan tugagan so'rovlarni qayta ishlaydi"
  - id: prometheus-security
    note: "HTTP endpoint'ga kira olgan har kim vaqt qatorlari va debug ma'lumotini ko'radi; admin API va lifecycle default o'chiq; TLS va basic auth"
  - id: cis-benchmarks
    note: "CIS Benchmarks: ekspertlar konsensusiga asoslangan xavfsiz konfiguratsiya tavsiyalari"
quiz:
  - q: "Skaner `cache01` da Redis parolsiz javob berayotganini topdi. CVE raqami yo'q. Mijozning dasturchisi: \"CVE yo'q ekan, demak zaiflik emas\". To'g'ri javob qaysi?"
    options:
      - "To'g'ri: zaiflik faqat CVE raqami bilan qayd etiladi, shusiz hisobotga kirmaydi"
      - "Bu sozlama xatosi: ruxsatsiz o'qish va yozishga yo'l ochadi, demak bu topilma"
      - "Bu eski versiya nuqsoni: Redis'ni eng yangisiga yangilash uni to'liq yopadi"
      - "CVSS balli hisoblab bo'lmagani uchun buni topilma emas, tavsiya deb yozish kerak"
    answer: 1
    explain: "CVE mahsulotdagi nuqsonga beriladi. Parolsiz Redis esa o'rnatish qarori. Yangilash sozlamani o'zgartirmaydi, hisobotda u alohida topilma va alohida tuzatish."
  - q: "nginx `location /files/` blokida `autoindex` yozilmagan va `index.html` yo'q. Katalog ro'yxati chiqadimi?"
    options:
      - "Yo'q: default qiymat `off`, yuqori kontekstda yoqilmagan bo'lsa chiqmaydi"
      - "Ha: index fayl bo'lmasa, nginx `autoindex` sozlamasidan qat'i nazar ro'yxat chiqaradi"
      - "Ha: `autoindex` default `on`, uni `location` ichida o'chirmaguncha ro'yxat chiqadi"
      - "Faqat HTTPS'da chiqadi: oddiy HTTP so'rovda nginx katalogni yashiradi"
    answer: 0
    explain: "Default qiymat `off`. Lekin u `http` yoki `server` darajasida yoqilgan bo'lsa meros bo'lib tushadi, shuning uchun amaldagi (effective) konfiguratsiyani tekshirish kerak."
  - q: "Mijoz SNMPv2c community satrini `public` dan uzun tasodifiy qiymatga almashtirdi. Qanday qoldiq xavf bor?"
    options:
      - "Qoldiq xavf yo'q: uzun tasodifiy satrni taxmin qilib ham, ushlab ham bo'lmaydi"
      - "Qoldiq xavf yo'q: v2c community satri faqat loopback interfeysida ishlaydi"
      - "v2c satri ochiq matnda yuradi; SNMPv3 authPriv va manzil cheklovi kerak"
      - "v3 ga o'tish shart emas: SNMP UDP ishlatgani uchun satrni ushlab bo'lmaydi"
    answer: 2
    explain: "v2c da community shifrlanmaydi. Tasodifiy qiymat taxminni qiyinlashtiradi, ushlashni emas. v3 USM autentifikatsiya va shifrlash beradi."
  - q: "Prometheus `9090` portida parolsiz javob beradi, admin API o'chiq. Eng aniq ta'sir bayoni qaysi?"
    options:
      - "Ta'sir yo'q: admin API o'chiq bo'lsa, ma'lumotni ham o'qib bo'lmaydi"
      - "Server ustidan to'liq boshqaruv olinadi: PromQL orqali buyruq bajariladi"
      - "O'qish imkoni ham yo'q: parol bo'lmasa ham metrikalar shifrlangan bo'ladi"
      - "Kirgan har kim metrikalar, debug ma'lumoti va nishonlar ro'yxatini ko'radi"
    answer: 3
    explain: "Prometheus xavfsizlik modeliga ko'ra HTTP endpoint'ga kira olgan foydalanuvchi hamma ma'lumotni ko'radi. Admin API default o'chiq, shuning uchun ta'sirni o'qish deb aniq yozish kerak, oshirib emas."
  - q: "Konfiguratsiya topilmalari har chorakda qaytib kelayapti. Qaysi tavsiya ildiz sababga qaratilgan?"
    options:
      - "Har chorakda qo'lda tuzatib, avvalgi hisobot tavsiyalarini yana takrorlash"
      - "Xavfsiz baseline'ni kodda belgilab, undan driftni avtomatik tekshirish"
      - "Skan tezligini pasaytirib, qaytayotgan topilmalar sonini ancha kamaytirish"
      - "Qaytgan topilmalarni risk qabul qilindi deb yopib, hisobotdan chiqarish"
    answer: 1
    explain: "Qaytalanish qo'lda o'zgarishlar va shablondagi xatodan keladi. Baseline manbada tuzatilsa va drift kuzatilsa, yangi server ham to'g'ri tug'iladi."
  - q: "`dev-panel` da FleetPanel login sahifasi internetdan ochiladi. Siz default login va parolni sinab ko'rmoqchisiz. Nima qilasiz?"
    options:
      - "Bir necha marta sinab ko'raman: default parol sozlama xatosi, ruxsat shart emas"
      - "Hech narsa yozmayman: internetdan ochiladigan login sahifasi oddiy holat"
      - "RoE ruxsat bermasa sinamayman: ochiq panelni yozib, tekshiruvni kelishaman"
      - "Parolni topmaguncha urinaman, keyin mijozga natijani dalili bilan beraman"
    answer: 2
    explain: "Login urinishi alohida faol amal: lockout va ruxsat masalasi bor. Ochiq admin panel o'z-o'zidan topilma, hisob tekshiruvi RoE'da bo'lishi kerak (47-54 darslar)."
task:
  title: "Konfiguratsiya auditi funksiyasi"
  prompt: |
    `audit(cfg)` funksiyasini yozing. U topilma nomlarini alifbo tartibida qaytaradi:
    - `redis-noauth`: parol yo'q va `bind` `127.0.0.1` emas
    - `snmp-cleartext`: versiya `v2c`
    - `snmp-default-community`: community `public` yoki `private`
    - `snmp-weak-level`: versiya `v3`, lekin daraja `authPriv` emas
    - `nginx-autoindex`: `autoindex` `on`
    - `admin-exposed`: panel internetga ochiq va `allowlist` bo'sh
  lang: ts
  starter: |
    type Cfg = {
      redis?: { bind: string; requirepass: boolean };
      snmp?: { version: "v2c" | "v3"; community?: string; level?: string };
      nginx?: { autoindex: "on" | "off" };
      admin?: { internet: boolean; allowlist: string[] };
    };

    function audit(cfg: Cfg): string[] {
      const out: string[] = [];
      // TODO: qolgan qoidalarni yozing
      if (cfg.redis && !cfg.redis.requirepass) out.push("redis-noauth");
      return out.sort();
    }

    console.log(audit({ redis: { bind: "0.0.0.0", requirepass: false }, snmp: { version: "v2c", community: "public" } }));
  solution: |
    type Cfg = {
      redis?: { bind: string; requirepass: boolean };
      snmp?: { version: "v2c" | "v3"; community?: string; level?: string };
      nginx?: { autoindex: "on" | "off" };
      admin?: { internet: boolean; allowlist: string[] };
    };

    function audit(cfg: Cfg): string[] {
      const out: string[] = [];
      const { redis, snmp, nginx, admin } = cfg;
      if (redis && !redis.requirepass && redis.bind !== "127.0.0.1") out.push("redis-noauth");
      if (snmp?.version === "v2c") out.push("snmp-cleartext");
      if (snmp && ["public", "private"].includes(snmp.community ?? "")) out.push("snmp-default-community");
      if (snmp?.version === "v3" && snmp.level !== "authPriv") out.push("snmp-weak-level");
      if (nginx?.autoindex === "on") out.push("nginx-autoindex");
      if (admin && admin.internet && admin.allowlist.length === 0) out.push("admin-exposed");
      return out.sort();
    }

    console.log(audit({ redis: { bind: "0.0.0.0", requirepass: false }, snmp: { version: "v2c", community: "public" } }));
  solutionNotes: |
    - Har qoida mustaqil: bitta xizmat bir nechta topilma berishi mumkin (v2c va default community).
    - Redis'da parol yo'qligi loopback'ga bog'langan holatda tarmoqdan ko'rinmaydi, shuning uchun `bind` ham hisobga olinadi.
    - `v3` yozilgani yetarli emas: daraja `authPriv` bo'lmasa shifrlash yo'q.
    - Funksiya yo'q bo'limni topilma deb hisoblamaydi. Real auditda "tekshirilmadi" holati alohida yoziladi.
  checklist:
    - "parol va bind birga baholanadi"
    - "v2c va default community alohida topilma"
    - "v3 uchun xavfsizlik darajasi tekshiriladi"
    - "natija alifbo tartibida"
---

## Muammo

Avtopark MChJ bilan engagement'ning uchinchi kuni. Skaner hisobotida CVE raqamli topilmalar bor, IT bo'limi ularni yangilash rejasiga kiritdi. Shu hisobotning pastrog'ida boshqa turdagi qatorlar turibdi: kesh serveri parol so'ramaydi, monitoring serveri `public` so'zi bilan tizim ma'lumotini beradi, veb-saytning `/files/` katalogi fayllar ro'yxatini chiqaradi, dev panel internetdan ochiladi. Ularning hech birida CVE yo'q.

Bu yerda uch xil xato qilinadi. Birinchisi: CVE yo'qligi sababli topilmani "tavsiya" darajasiga tushirib yuborish. Ikkinchisi: paketni yangilab muammo yopildi deb hisoblash, holbuki sozlama o'z joyida qoladi. Uchinchisi: har bir ochiq portni "kritik" deb yozish va mijozning e'tiborini haqiqiy xavfdan chalg'itish.

Konfiguratsiya xatosi odatda murakkab ekspluatatsiyani talab qilmaydi. Parolsiz keshga ulanish uchun hujumchiga zaiflik kerak emas, tarmoqda bo'lishi yetarli. Shuning uchun bunday topilmalar ko'pincha hujum yo'lining eng arzon bo'g'ini bo'ladi.

## Asosiy g'oya

**Security misconfiguration** (noto'g'ri konfiguratsiya) - mahsulot kodida nuqson bo'lmagan holda, o'rnatish yoki ishlatishdagi qaror tufayli paydo bo'lgan zaiflik. Uni CVE bilan emas, kutilgan holat bilan taqqoslab topamiz: "bu xizmat kimga, qaysi autentifikatsiya bilan, nimani berishi kerak edi?"

Kutilgan holatning yozma ko'rinishi **security baseline** deyiladi: har bir xizmat turi uchun qaysi sozlama qanday bo'lishi kerakligi ro'yxati. Uni noldan yozish shart emas. CIS Benchmarks operatsion tizimlar, server dasturlari, cloud va boshqa mahsulot oilalari uchun ekspertlar kelishuvi asosida tuzilgan tavsiyalar to'plami. Baseline tanlangan, mijoz muhitiga moslangan va versiyalangan bo'lsa, "sizda xato" degan bahs "kelishilgan qoidadan chetlanish" degan aniq gapga aylanadi.

Vaqt o'tishi bilan real tizim baseline'dan uzoqlashadi: kimdir nosozlikni tekshirish uchun himoyani vaqtincha o'chiradi, yangi server eski shablondan yaratiladi, test panel unutiladi. Bu **konfiguratsiya drifti**. Bir martalik skan drift'ning bitta suratini ko'rsatadi, doimiy tekshiruv esa uning o'zini ushlaydi.

### Besh tur

| Tur | Avtopark'dagi misol | Asosiy savol | Tuzatish yo'nalishi |
|---|---|---|---|
| Autentifikatsiyasiz xizmat | Redis `cache01:6379` | Kim ulana oladi? | ACL, tarmoq cheklovi |
| Default sirli qiymat | SNMP `public` | Qiymat hammaga ma'lummi? | SNMPv3, manzil filtri |
| Ochiq boshqaruv interfeysi | FleetPanel `8443` | Internetdan kerakmi? | VPN yoki allowlist |
| Ma'lumot oshkor bo'lishi | nginx `/files/` | Nima ko'rinadi? | autoindex off, fayllarni olib tashlash |
| Keraksiz yoki unutilgan xizmat | Prometheus, dev panel | Egasi kim, kerakmi? | O'chirish yoki yopish |

Oxirgi qator eng ko'p e'tibordan chetda qoladi. Keraksiz xizmatni mustahkamlashdan ko'ra o'chirish arzonroq: o'chirilgan xizmatda na parol, na yangilash, na log masalasi qoladi. 15-darsdagi aktivlar inventari shu yerda ish beradi: egasi topilmagan xizmat ko'pincha konfiguratsiyasi ham qaralmagan xizmat bo'ladi.

## Chuqurroq: har bir xatoning mexanizmi

### Redis

Redis hujjati uni ishonchli muhitdagi ishonchli mijozlar uchun mo'ljallangan deb ta'riflaydi: TCP portiga ishonchsiz mijoz yetib bora olmasligi kerak. Himoyaning qatlamlari bir necha. `bind` xizmat qaysi interfeysda tinglashini belgilaydi. Protected mode (3.2.0 dan) Redis default sozlamada barcha interfeyslarga bog'langan va parolsiz bo'lsa, faqat loopback mijozlariga javob beradi. Uni administrator o'chirib qo'yishi mumkin, va amalda ko'p uchraydigan holat shu: ilova ulana olmadi, kimdir protected mode'ni o'chirdi.

Autentifikatsiyaning ikki yo'li bor. `requirepass` hamma mijoz uchun bitta parol beradi va u konfiguratsiya faylida ochiq yoziladi. ACL (Redis 6 dan) nomli foydalanuvchilar va ularga buyruq hamda kalit darajasidagi huquq beradi. Ikkala holatda ham `AUTH` buyrug'i shifrlanmagan kanalda ochiq ketadi, TLS alohida yoqiladi. Parolsizlik va keng `bind` birga kelsa, keshdagi sessiya va token'lar o'qilishi ham, yozilishi ham mumkin.

### SNMP

SNMPv1 va v2c da "community" satri parol vazifasini bajaradi va tarmoqda ochiq matnda yuradi (25-dars). `public` qiymati hammaga ma'lum, demak u sir emas. SNMPv3 ning User-based Security Model'i (RFC 3414) xabarni yo'lda o'zgartirishdan va o'zini boshqa foydalanuvchi deb ko'rsatishdan himoya qiladi, shifrlash esa autentifikatsiya bilan birga ishlaydi. Shuning uchun tavsiyada faqat "v3 ga o'ting" emas, xavfsizlik darajasi `authPriv` (ham autentifikatsiya, ham shifrlash) deb yoziladi: `noAuthNoPriv` darajasidagi v3 ko'rinishdan yangilik, mohiyatan ochiq eshik.

### Katalog ro'yxati

nginx'ning `autoindex` moduli `/` bilan tugagan so'rovda index fayl topilmasa, katalog ro'yxatini yasaydi. Default qiymati `off`, ya'ni kimdir uni ataylab yoqqan. Direktiva `http`, `server` va `location` darajasida yozilishi mumkin, ichki daraja tashqaridagini meros oladi. Ro'yxatning o'zi zaiflik emas, unda nima borligi ta'sirni belgilaydi: statik rasm katalogi va `backup-2026-02.tar.gz` yotgan katalog bir xil baho olmaydi.

### Prometheus va boshqa monitoring

Prometheus'ning xavfsizlik modeli ochiq aytadi: HTTP endpoint'ga ishonchsiz foydalanuvchi yetishi mumkin deb hisoblanadi va u barcha vaqt qatorlarini hamda debug ma'lumotini ko'radi, shuning uchun endpoint'larni internetga chiqarmaslik kerak. Ma'lumot o'chiradigan admin API (`--web.enable-admin-api`) va qayta yuklash yoki to'xtatish (`--web.enable-lifecycle`) default o'chiq. TLS va basic auth qo'llab-quvvatlanadi. Hisobotda shu farqni saqlang: o'qish ta'siri bor, o'zgartirish ta'siri flag'larga bog'liq.

### Ochiq admin panel

Panel internetga ochiq bo'lsa, unga parol taxmini, sizgan hisob ma'lumotlari va panelning o'z zaifliklari bilan urinish mumkin. Autentifikatsiya borligi ekspozitsiyani yo'qotmaydi. Birinchi savol: nega u internetdan kerak? Javob "xodim uydan kiradi" bo'lsa, yechim VPN yoki IP allowlist, "bilmaymiz" bo'lsa, shadow IT (markazdan hisobga olinmagan tizim) va o'chirish.

### Topilmani qanday yozish

Konfiguratsiya topilmasi to'rt qismdan iborat: dalil (so'rov va javob yoki sozlama qiymati), kutilgan holat (baseline bandi), ta'sir (aynan nima o'qiladi yoki o'zgaradi) va tuzatish (qaysi sozlama, qanday tekshiriladi). CVSS'ni bunday topilmaga hisoblash mumkin (30-dars), lekin u baholovchining tanlovlariga bog'liq. Shuning uchun metrikalarni ham yozib qo'ying.

### Bitta xatoning sinfi

Bitta parolsiz kesh ko'rsangiz, savol berishda davom eting: u qanday paydo bo'ldi? Uch ehtimol eng ko'p uchraydi. Birinchisi, o'rnatish shabloni (rasm, konteyner manifesti, avtomatlashtirish skripti) shunday sozlangan: unda shu shablondan yaratilgan barcha server kasal. Ikkinchisi, kimdir nosozlik paytida himoyani o'chirib, qaytarishni unutgan: unda o'zgarishlarni kuzatish yo'q. Uchinchisi, xizmat vaqtincha sinov uchun ko'tarilgan va ishlab chiqarishga o'tib ketgan: unda aktivning egasi va hayot sikli yo'q. Ildiz sabab har xil bo'lgani uchun tavsiya ham har xil. Faqat "parol qo'ying" deb yozsangiz, ertaga yaratilgan yangi server yana parolsiz tug'iladi.

Shu sababli hisobotda konfiguratsiya topilmalarini ikki qavatda berish foydali: har bir aktiv uchun aniq tuzatish va barchasi uchun umumiy tavsiya (baseline, shablon tekshiruvi, egasi belgilanmagan xizmatlar ro'yxati). Birinchisi administratorga, ikkinchisi rahbarga.

## Misol: laboratoriyada konfiguratsiya auditi

> **Ta'lim maqsadida.** Konfiguratsiya xatolarini zaiflik skani bilan topish faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda uni faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

### Skan natijasidan konfiguratsiya qatorlari

```pt run
const lab = pt.lab();
const scan = lab.vuln.scan("10.20.0.0/16");
for (const f of scan.findings.filter((x) => x.category === "konfiguratsiya")) {
  console.log(f.severity, f.id, f.exposure);
}
```

```text
high MISCONF-REDIS-NOAUTH@cache01:6379 internal
medium MISCONF-ADMIN-EXPOSED@dev-panel:8443 internet
medium MISCONF-DIRLISTING@www:443 internet
medium MISCONF-SNMP-PUBLIC@mon01:161 internal
low MISCONF-PROM-NOAUTH@mon01:9090 internal
```

Besh qatorning birortasida CVE yo'q. `exposure` ustuni muhim: `internet` belgili ikkitasi (panel va katalog ro'yxati) tashqaridagi har kimga ko'rinadi, qolganlari ichki tarmoqqa kirgan tomonga. Skaner og'irlikni o'z qoidasi bilan qo'yadi, uni siz aktivning ahamiyati bilan qayta baholaysiz (36-dars).

### Ta'sirsiz tasdiqlash

```pt run
const lab = pt.lab();
lab.vuln.scan("10.20.0.0/16");
for (const id of ["MISCONF-REDIS-NOAUTH@cache01:6379", "MISCONF-DIRLISTING@www:443"]) {
  lab.vuln.verify(id).print();
}
```

```text
MISCONF-REDIS-NOAUTH@cache01:6379: confirmed (konfiguratsiya qiymati)
  6379/tcp: PING -> +PONG (AUTH so'ralmadi)
  redis requirepass: yo'q
  redis protected-mode: no
  redis bind: 0.0.0.0
MISCONF-DIRLISTING@www:443: confirmed (konfiguratsiya qiymati)
  443/tcp: GET /files/ -> 200 "Index of /files/" (backup-2026-02.tar.gz, contracts/)
  nginx autoindex /files/: on
```

Redis'da dalil ikki qatlamli: tarmoqdan `PING` ga parolsiz `+PONG` va serverdagi sozlama qiymatlari (`requirepass` yo'q, `protected-mode` `no`, `bind` `0.0.0.0`). Uchala qiymat birga turgani uchun xizmat ochiq. Kalitlar o'qilmadi va yozilmadi: ta'sirni isbotlash uchun bunga ehtiyoj yo'q. Katalog holatida ham fayl yuklab olinmaydi, fayl nomlari yetarli. Real engagement'da serverdagi sozlama qiymatini siz faqat autentifikatsiyali kirish kelishilgan bo'lsa ko'rasiz, aks holda uni mijoz administratori tasdiqlaydi.

### Himoyachi nimani ko'radi

```pt run
const lab = pt.lab();
lab.vuln.scan("cache01.srv.avtopark.test");
lab.vuln.verify("MISCONF-REDIS-NOAUTH@cache01:6379");
for (const e of lab.eng.telemetry) {
  console.log(e.source, e.kind, e.data.signature ?? e.data.note ?? "");
}
```

```text
ids vuln-scan zaiflik skaneri User-Agent va plagin so'rovlari
web request tasdiqlash so'rovi: MISCONF-REDIS-NOAUTH@cache01:6379
```

IDS zaiflik skanerining izini, ikkinchi qator esa tasdiqlash so'rovini ko'rsatadi. Model soddalashtirilgan: real xizmat muvaffaqiyatli parolsiz ulanishni default holatda log'ga yozmasligi mumkin, shuning uchun aniqlash ko'pincha tarmoq qurilmalari logi va kutilmagan manbadan ulanish qoidalariga tayanadi. Mijoz SOC'i bu ikki hodisani ko'rmagan bo'lsa, bu ham hisobotga yoziladigan kuzatuv.

### Mashq: konfiguratsiyani baseline bilan solishtirish

Skaner tarmoqdan ko'ringanini beradi. Konfiguratsiya auditida esa siz sozlama qiymatlarini olasiz va ularni qoidalarga solishtirasiz.

```pt run
type Cfg = {
  redis?: { bind: string; requirepass: boolean };
  snmp?: { version: "v2c" | "v3"; community?: string; level?: string };
  nginx?: { autoindex: "on" | "off" };
  admin?: { internet: boolean; allowlist: string[] };
};

function audit(cfg: Cfg): string[] {
  const out: string[] = [];
  // TODO: qolgan qoidalarni yozing
  if (cfg.redis && !cfg.redis.requirepass) out.push("redis-noauth");
  return out.sort();
}

console.log(audit({ redis: { bind: "0.0.0.0", requirepass: false }, snmp: { version: "v2c", community: "public" } }));
```

```pt test
check("Redis parolsiz va keng bind", () => audit({ redis: { bind: "10.20.20.31", requirepass: false } }).join() === "redis-noauth");
check("loopback'dagi parolsiz Redis tarmoqdan ochiq emas", () => audit({ redis: { bind: "127.0.0.1", requirepass: false } }).length === 0);
check("v2c va public ikkita topilma", () => audit({ snmp: { version: "v2c", community: "public" } }).join() === "snmp-cleartext,snmp-default-community");
check("v3 authNoPriv zaif, authPriv toza", () => audit({ snmp: { version: "v3", level: "authNoPriv" } }).join() === "snmp-weak-level" && audit({ snmp: { version: "v3", level: "authPriv" } }).length === 0);
check("allowlist bor panel topilma emas", () => audit({ admin: { internet: true, allowlist: ["198.51.100.0/24"] }, nginx: { autoindex: "off" } }).length === 0);
check("hammasi birga, alifbo tartibida", () => audit({ nginx: { autoindex: "on" }, admin: { internet: true, allowlist: [] } }).join() === "admin-exposed,nginx-autoindex");
```

Testlar qoidaning chegaralarini tekshiradi: loopback'ga bog'langan parolsiz Redis tarmoq topilmasi emas, lekin mahalliy foydalanuvchilar nuqtai nazaridan alohida ko'rib chiqilishi mumkin; allowlist'li ochiq panel esa ro'yxat to'g'ri yozilganiga tayanadi. Bunday chegara holatlarni funksiya hal qilmaydi, auditor izoh bilan yozadi.

Retest'ni ham o'sha joylashuvlardan bajaring. Port ofisdan yopilgan bo'lsa ham DMZ yoki IPv6 orqali ochiq qolishi mumkin (26 va 27-darslar).

## Qachon qo'llamaslik kerak

- Konfiguratsiyani "tekshirish" uchun sozlamani o'zgartirmang. Parolsiz keshga test kaliti yozish ham holatni o'zgartirish, o'chirish buyrug'i esa butun ma'lumotni yo'qotishi mumkin.
- Default parol sinovi login urinishi hisoblanadi. RoE'da ruxsat va lockout siyosati aniqlanmagan bo'lsa bajarmang.
- Har bir ochiq portni xato deb yozmang. Ochiq `443` veb-server uchun kutilgan holat. Topilma kutilgan holatdan farq bo'lganda paydo bo'ladi.
- Benchmark bandlarini ko'r-ko'rona talab qilmang. Ba'zi qattiqlashtirish ilovani buzadi. Chetlanishni sababi, egasi va muddati bilan hujjatlashtirish ko'r-ko'rona bajarishdan yaxshiroq.
- Tashqi provayder boshqaradigan xizmat (status sahifasi, CDN) sozlamasini sinamang: u scope'dan tashqarida bo'lishi mumkin (3-dars).

## Himoyachi nuqtai nazaridan

Aniqlash uch manbadan keladi: tarmoq (kutilmagan manbadan boshqaruv portlariga ulanish), xizmat logi (autentifikatsiyasiz so'rov, `401` yo'qligi) va konfiguratsiya monitoringi (baseline'dan chetlanish). Uchinchisi eng kuchlisi, chunki hujum bo'lmasdan oldin signal beradi.

Tuzatish tartibi: avval kirishni cheklash (firewall), keyin autentifikatsiya, keyin shablonni tuzatish. Masalan, server egasi quyidagi buyruqlar bilan amaldagi holatni tekshiradi:

```bash
# faqat o'z serveringizda, tekshirish uchun
ss -ltnp                      # qaysi xizmat qaysi manzilda tinglaydi
nginx -T | grep -n autoindex  # amaldagi konfiguratsiya
systemctl list-unit-files --state=enabled
```

Tuzatilgach retest qilinadi: port manbaga qarab yopilganmi, autentifikatsiya talab qilinadimi, shablondan yaratilgan yangi server ham to'g'ri tug'iladimi. Hisobotda bitta server emas, sinf ko'rinadi: "uchta xizmat autentifikatsiyasiz" degan xulosa rahbarga baseline yo'qligini ko'rsatadi.

Hisobot yozishda bitta amaliy tartib yordam beradi. Har konfiguratsiya topilmasi uchun "kim bu sozlamani o'zgartira oladi?" degan savolga javob yozing: tizim administratori, ilova jamoasi, tarmoq jamoasi yoki tashqi provayder. Egasi aniq bo'lmagan tavsiya ko'pincha bajarilmay qoladi. Keyin "tuzatilganini qanday ko'ramiz?" degan savolga javob bering: qaysi joylashuvdan qaysi so'rov qanday javob qaytarishi kerak. Bu jumla retest'ning tayyor mezoniga aylanadi va ikki tomon o'rtasida "biz tuzatdik" bahsini oldindan hal qiladi.

## Xulosa

- Konfiguratsiya xatosida CVE yo'q, lekin ta'siri real; tuzatishi yangilash emas, sozlama va kirishni cheklash.
- Kutilgan holat yozma baseline bo'lsa, topilma bahsli fikr emas, o'lchanadigan chetlanish.
- Ta'sirni aniq yozing: nima o'qiladi, nima o'zgaradi, qaysi joylashuvdan.
- Tasdiqlash uchun ma'lumot o'qimang va holatni o'zgartirmang: javob va sozlama qiymati yetarli.
- Keraksiz xizmatni o'chirish uni mustahkamlashdan arzon; qaytalanishni shablon va drift nazorati to'xtatadi.
