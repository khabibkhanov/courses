---
n: 7
slug: ish-muhiti
title: "Ish muhiti: izolyatsiyalangan laboratoriya, logbook va dalil yig'ish"
summary: "Engagement'ning ishchi intizomi: sinov stansiyasini va mijoz ma'lumotini ajratish, izolyatsiyalangan laboratoriya, vaqtni sinxronlash, har amal yoziladigan logbook, dalil yozuvi va yaxlitlik (hash, chain of custody). Laboratoriyada logbook firewall telemetriyasi bilan solishtiriladi va hash zanjiri orqali dalil jurnalidagi tahrir aniqlanadi."
duration: 50
sources:
  - id: nist-800-115
    note: "Qisqacha mazmun: baholovchi harakatlarini loglash va texnik ma'lumotni yig'ish, saqlash, uzatish, yo'q qilishni to'g'ri boshqarish; mundarijada 7.4-bo'lim (Data Handling)"
  - id: nist-800-86
    note: "3.1-bo'lim: ma'lumot olish qadamlari, yaxlitlikni message digest bilan tekshirish, chain of custody, har qadamni hujjatlashtirish"
  - id: ptes
    note: "Pre-engagement: dalilni shifrlash, sinov mashinasini engagement'lar orasida tozalash, aloqani shifrlash"
  - id: ptes-pre
    note: "Pre-engagement: dalilni shifrlash va sinov mashinasini tozalash tavsiyasi shu sahifadan"
quiz:
  - q: "Mijoz SOC'i qo'ng'iroq qildi: \"14:32 da `db01` ga ulanish urinishlari ko'rdik, bu sizmi?\" Javob berishni eng tez nima ta'minlaydi?"
    options:
      - "Pentesterning xotirasi, chunki amalni o'zi bajargan va darhol ayta oladi"
      - "Vaqt, manba manzil, nishon va amal yozilgan logbook hamda sinxronlangan soat"
      - "Engagement tugagach yoziladigan, barcha topilmalar jamlangan yakuniy hisobot"
      - "Skanerning standart sozlamalari, chunki ular qaysi portlar sinalishini ko'rsatadi"
    answer: 1
    explain: "Savol hozir beriladi va haqiqiy hujumni istisno qilish kerak. Logbook va sinxron soat bilan javob bir necha daqiqada tekshiriladi. Manzil yoki vaqt mos kelmasa, bu hodisa sifatida ko'tariladi."
  - q: "Dalil faylining SHA-256 qiymati yozib qo'yilgan. Bu nimani isbotlaydi?"
    options:
      - "Fayl mazmuni serverdagi haqiqiy holatni to'liq va to'g'ri aks ettirishini"
      - "Faylni aynan qaysi shaxs, qaysi qurilmada va qachon yaratganini"
      - "Hash olingandan beri fayl o'zgarmaganini, hash ishonchli bo'lsa"
      - "Fayl shifrlanganini va uni faqat kalit egasi o'qiy olishini"
    answer: 2
    explain: "Hash yaxlitlik tekshiruvi. Mualliflikni ham, mazmun to'g'riligini ham isbotlamaydi. Agar hash va fayl bir joyda bo'lsa va kimdir ikkalasini almashtira olsa, tekshiruv foydasiz."
  - q: "Hash zanjiridagi har yozuv oldingi yozuvning hash'ini o'z ichiga oladi. O'rtadagi yozuv o'chirilsa nima bo'ladi?"
    options:
      - "Keyingi `prev` qiymati mos kelmay qoladi"
      - "Hech narsa: har bir yozuvning hash'i mustaqil"
      - "Keyingi hash'lar o'zi qayta hisoblanib qoladi"
      - "Uzilish faqat oxirgi yozuv o'chsa ko'rinadi"
    answer: 0
    explain: "Zanjir aloqasi o'chirish va joyini almashtirishni ko'rsatadi. Aksincha, oxiridagi yozuvlarni kesib tashlash zanjirning o'zidan ko'rinmaydi: buning uchun oxirgi hash boshqa joyga (masalan mijozga) yuboriladi."
  - q: "Laptopda oldingi mijozning skan natijalari bor, yangi engagement ertaga boshlanadi. To'g'ri yo'l qaysi?"
    options:
      - "Yangi papka ochish yetarli: eski natijalar alohida papkada aralashmaydi"
      - "Natijalarni keyingi mijoz bilan solishtirish uchun laptopda saqlab turish"
      - "Shartnomaga ko'ra yo'q qilish yoki arxivlab, toza muhitdan boshlash"
      - "Eski natijalarni yangi mijozga hisobot namunasi sifatida ko'rsatib berish"
    answer: 2
    explain: "PTES sinov mashinasini engagement'lar orasida tozalashni tavsiya qiladi. Aralashgan muhitda bir mijoz ma'lumoti boshqasining hisobotiga tushishi mumkin."
  - q: "Izolyatsiyalangan laboratoriyada zaiflikni takrorlash nega foydali va qachon noto'g'ri xulosa beradi?"
    options:
      - "Real tizim bilan bir xil natija beradi, chunki zaiflik faqat dastur kodiga bog'liq"
      - "Production'ga tegmasdan tekshiradi, lekin muhit farq qilsa natija ko'chmaydi"
      - "Ruxsat va qaydsiz sinash uchun foydali, shuning uchun natijasi hisobotga kiritilmaydi"
      - "Faqat skanerni sozlashga foydali, qo'lda takrorlangan natija esa noto'g'ri bo'ladi"
    answer: 1
    explain: "Laboratoriya xavfni kamaytiradi, lekin model hech qachon to'liq nusxa emas. Hisobotda natija qayerda olinganini yozing: production'da kuzatilgan va laboratoriyada takrorlangan boshqa darajadagi dalil."
  - q: "Logbook yozuvida xato vaqt yozib qo'ydingiz. Nima qilasiz?"
    options:
      - "Eski yozuvni o'chirib, o'rniga to'g'ri vaqtli yangisini yozaman"
      - "Eski yozuvdagi vaqtni joyida tahrirlab, to'g'ri qiymatni qo'yaman"
      - "Hech narsa qilmayman, chunki logbook yozuvlariga tegib bo'lmaydi"
      - "Eskisini qoldirib, unga havola qiluvchi tuzatish yozuvi qo'shaman"
    answer: 3
    explain: "Append-only tartibda tarix yo'qolmaydi: nima, qachon va nega tuzatilgani ko'rinadi. Joyida tahrirlash logbook'ga ishonchni yo'q qiladi."
task:
  title: "Dalil zanjirini tekshirish"
  prompt: |
    `verify(rows)` funksiyasini yozing. Har yozuvda `id`, `what`, `prev` va `hash` bor. `hash` = `pt.hash.sha256([prev, id, what].join("|"))`. Birinchi yozuvning `prev` qiymati 64 ta `"0"`.

    Ro'yxatni boshidan tekshiring va birinchi buzilgan yozuvning `id` sini qaytaring. Buzilish ikki xil:

    1. yozuvning `prev` qiymati oldingi yozuvning `hash` qiymatiga (birinchisi uchun nollarga) teng emas;
    2. yozuvning `hash` qiymati uning mazmunidan hisoblangan qiymatga teng emas.

    Hammasi joyida bo'lsa `"ok"` qaytaring. Starter faqat ikkinchi shartni tekshiradi.
  lang: ts
  starter: |
    type Row = { id: string; what: string; prev: string; hash: string };
    const digest = (prev: string, id: string, what: string) => pt.hash.sha256([prev, id, what].join("|"));

    function verify(rows: Row[]): string {
      for (const r of rows) {
        // TODO: zanjir aloqasini (prev) ham tekshiring
        if (digest(r.prev, r.id, r.what) !== r.hash) return r.id;
      }
      return "ok";
    }

    const zero = "0".repeat(64);
    const a = { id: "E-001", what: "443 open", prev: zero, hash: digest(zero, "E-001", "443 open") };
    console.log(verify([a]));
  solution: |
    type Row = { id: string; what: string; prev: string; hash: string };
    const digest = (prev: string, id: string, what: string) => pt.hash.sha256([prev, id, what].join("|"));

    function verify(rows: Row[]): string {
      let expected = "0".repeat(64);
      for (const r of rows) {
        if (r.prev !== expected) return r.id;
        if (digest(r.prev, r.id, r.what) !== r.hash) return r.id;
        expected = r.hash;
      }
      return "ok";
    }

    const zero = "0".repeat(64);
    const a = { id: "E-001", what: "443 open", prev: zero, hash: digest(zero, "E-001", "443 open") };
    console.log(verify([a]));
  solutionNotes: |
    - Faqat o'z hash'ini tekshirish o'chirishni ko'rmaydi: qolgan yozuvlarning har biri o'zicha to'g'ri.
    - `expected` o'zgaruvchisi oldingi yozuvning hash'ini olib yuradi, shuning uchun o'chirish va o'rin almashtirish uzilish beradi.
    - Oxirgi yozuvlarni kesib tashlash bu funksiyada `ok` beradi: oxirgi hash tashqarida saqlanishi kerak.
  checklist:
    - "birinchi yozuvning prev qiymati nollar bilan solishtiriladi"
    - "o'chirilgan yozuv keyingisining id'si orqali ko'rinadi"
    - "tahrirlangan mazmun aniqlanadi"
    - "bo'sh ro'yxat ok"
---

## Muammo

Engagement'ning uchinchi kuni Avtopark IT administratori yozadi: "Kecha kechqurun buyurtmalar API'si o'n daqiqa sekinlashdi. Siz nimadir qildingizmi?" Pentester terminal tarixini varaqlaydi: vaqt yo'q, bir qismi boshqa oynada qolgan. "Menimcha yo'q" degan javob mijozni ham, pentesterni ham himoya qilmaydi.

Ikkinchi vaziyat hisobot topshirilgandan keyin chiqadi. Mijoz bitta topilmani rad etadi: "Bu port bizda hech qachon ochiq bo'lmagan." Dalil sifatida faqat qo'lda ko'chirilgan bir qator matn bor, qachon va qayerdan olingani yozilmagan. Uchinchisi eng og'iri: pentesterning laptopi yo'qoladi va unda ikki mijozning skan natijalari, konfiguratsiya nusxalari va bitta parol shifrlanmagan holda yotadi.

Uchala holatda muammo texnik bilim yetishmasligi emas, ish muhiti va yozuv intizomi yo'qligi. Bu dars o'sha intizomni belgilaydi: qayerdan ishlaysiz, nimani yozasiz va dalilni qanday saqlaysiz.

## Asosiy g'oya

### Uchta ajratilgan muhit

**Sinov stansiyasi** - engagement uchun maxsus laptop yoki virtual mashina. Kundalik pochta, shaxsiy brauzer va boshqa mijozlar ma'lumoti unda yo'q. Disk shifrlangan, engagement tugagach muhit tozalanadi yoki qayta yaratiladi. PTES pre-engagement bo'limi dalilni shifrlash va sinov mashinasini engagement'lar orasida tozalashni tavsiya qiladi.

**Izolyatsiyalangan laboratoriya** - tashqi tarmoqqa va mijoz tarmog'iga yo'li yo'q muhit: virtual mashinalar host-only yoki ichki virtual tarmoqda, namunaviy ma'lumot sintetik. Bu yerda vosita qanday ishlashi, qanday iz qoldirishi va biror tekshiruv xizmatni yiqitib qo'ymasligi oldindan sinaladi. Izolyatsiya e'lon qilinmaydi, tekshiriladi: laboratoriya mashinasidan tashqi manzilga yo'l yo'qligiga ishonch hosil qiling.

**Mijoz muhiti** - faqat scope, vaqt oynasi va kelishilgan manzildan. Sinov manzillari oldindan mijozga beriladi (laboratoriyada `203.0.113.50`), shunda himoyachi sizning trafikni boshqasidan ajratadi.

Kursdagi `pt` laboratoriyasi ikkinchi muhitning eng sodda shakli: hamma narsa brauzer xotirasida, hech qanday paket tashqariga chiqmaydi. O'z laboratoriyangizni qurishda Linux va DevOps kurslaridagi virtualizatsiya va tarmoq bilimidan foydalaning.

### Engagement oldidan tekshirish

Birinchi so'rovdan oldin qisqa ro'yxatdan o'ting:

1. Muhit toza holatdan yaratilganmi va oldingi mijoz fayllari yo'qligiga ishonchingiz bormi?
2. Disk shifrlashi yoqilganmi?
3. Soat sinxronlanganmi va logbook qaysi vaqt zonasida yuritiladi?
4. Chiqish manzilingiz mijozga aytilgan manzil bilan bir xilmi? VPN uzilib qolsa, trafik boshqa manzildan ketadimi?
5. Vosita versiyalari yozib olinganmi? Engagement o'rtasida yangilash natijani o'zgartirishi mumkin.
6. Dalil ombori va uning zaxira nusxasi qayerda?

Linux stansiyasida vaqt va yo'lni tekshirish uchun egasining o'z buyruqlari yetadi:

```bash
timedatectl status          # soat sinxronlanganmi
ip route show               # trafik qaysi interfeys va gateway orqali chiqadi
lsblk -o NAME,TYPE,FSTYPE   # shifrlangan bo'lim (crypto_LUKS) bormi
```

### Logbook

NIST SP 800-115 baholash xavfini kamaytiruvchi amallar qatorida baholovchi harakatlarini loglashni sanaydi. Logbook yozuvi kamida shu savollarga javob beradi:

| Maydon | Misol |
|---|---|
| Vaqt va vaqt zonasi | `2026-03-02 09:04 +05:00` |
| Kim | tester ismi |
| Qayerdan | sinov manzili |
| Nishon | host, port, URL |
| Amal va vosita | TCP probe, vosita nomi va versiyasi |
| Natija | open, xato, rad etildi |
| Izoh | nega qilindi, nima kuzatildi, kimga xabar berildi |

Rad etilgan va bajarilmagan amallar ham yoziladi. "Bu nishon scope'da yo'q ekan, tegmadim" degan qator keyin savol tug'ilganda eng foydali dalil bo'ladi. Terminal yozuvi va vosita loglari logbook'ni to'ldiradi, lekin uning o'rnini bosmaydi: ularda "nega" yo'q.

### Vaqt

Logbook mijoz logi bilan faqat soatlar mos bo'lsa solishtiriladi. Sinov stansiyasi NTP bilan sinxronlanadi, vaqt zonasi yozuvda ko'rsatiladi yoki hammasi UTC'da yuritiladi. Besh daqiqalik siljish bitta hodisani ikkita alohida hodisadek ko'rsatadi.

## Chuqurroq: dalil, yaxlitlik va chain of custody

### Yaxshi dalil

Dalil topilmani boshqa odam tushunishi va tekshirishi uchun yetarli, lekin ortig'isiz bo'lishi kerak. Har dalil yozuvida: identifikator, vaqt, manba va nishon, nima kuzatilgani (xom javob yoki uning zarur qismi), qanday sharoitda olingani va kim olgani. Skrinshot yordamchi: undan qidirib ham, hash bilan qayta tekshirib ham bo'lmaydigan narsa chiqadi. Matnli xom natija yaxshiroq, lekin unda sir va shaxsiy ma'lumot bo'lishi mumkin (8 va 91-darslar).

Uch darajani aralashtirmang:

- **kuzatildi** - o'zingiz olgan javob (port `syn-ack` qaytardi);
- **xulosa** - kuzatuvdan chiqarilgan fikr (bu yerda web server ishlayapti);
- **gipoteza** - hali tekshirilmagan taxminiy fikr (versiya eskiga o'xshaydi).

Hisobotda har biri o'z nomi bilan yoziladi.

### Hash va zanjir

NIST SP 800-86 ma'lumot olishni uch qadam deb beradi: olish tartibini rejalash, olish va yaxlitlikni tekshirish. Tekshirish odatda asl nusxa va ko'chirmaning message digest'ini hisoblab solishtirishdir. Dalil huquqiy yoki intizomiy jarayonda kerak bo'lishi mumkin bo'lsa, qo'llanma **chain of custody** yuritishni aytadi: dalil kimning qo'lida bo'lgan, qachon va u bilan nima qilgan. Ish asl nusxada emas, ko'chirmada olib boriladi.

Bitta fayl uchun hash yetarli. Jurnal uchun qo'shimcha usul - **hash zanjiri**: har yozuvning hash'i oldingi yozuv hash'ini ham qamraydi. O'rtadagi yozuvni tahrirlash yoki o'chirish zanjirni uzadi. Chegarasi bor: butun zanjirni qayta hisoblay oladigan odam uni yashirishi mumkin, oxirini kesish esa zanjirdan ko'rinmaydi. Shuning uchun oxirgi hash vaqti-vaqti bilan mustaqil joyga yuboriladi, masalan kunlik status xatida mijozga.

### Dalil yozuvi namunasi

Bitta topilmaning dalili alohida o'qilganda ham tushunarli bo'lishi kerak:

```yaml
id: E-002
time: "2026-03-02T09:05:00+05:00"
source: "203.0.113.50"
target: "api.avtopark.test:5432/tcp"
observed: "javob yo'q, holat filtered"
method: "TCP SYN probe, bitta urinish"
collected_by: tester
sha256: "xom natija faylining hash'i"
```

`observed` maydonida faqat kuzatuv turadi. "Baza himoyalangan" degan xulosa bu yerga yozilmaydi: `filtered` holati faqat shu pozitsiyadan javob kelmaganini bildiradi, ichki tarmoqdan port ochiq bo'lishi mumkin. Bunday farqlar 18-darsda batafsil.

### Saqlash, uzatish, yo'q qilish

NIST SP 800-115 texnik ma'lumotni yig'ish, saqlash, uzatish va yo'q qilishni baholash davomida to'g'ri boshqarishni talab qiladi (7.4-bo'lim). Amaliy minimum:

- dalil ombori shifrlangan, kirish faqat engagement jamoasiga;
- uzatish faqat kelishilgan shifrlangan kanaldan, pochtaga ochiq ilova emas;
- saqlash muddati va yo'q qilish usuli shartnomada yozilgan;
- yo'q qilingani qayd etiladi.

## Misol: logbook va dalil jurnali

> **Ta'lim maqsadida.** Port skani va probe faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda uni faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

### Logbook o'zi yoziladi, lekin o'qilishi kerak

`api.avtopark.test` ning uch porti, keyin bitta probe, keyin scope'dan tashqari nishonga urinish rejasi. Oxirgi amal so'rov yubormaydi: `tryAuthorize` faqat qarorni tekshiradi.

```pt run
const lab = pt.lab();
lab.net.scan(["api.avtopark.test"], { ports: [22, 443, 5432] });
lab.eng.advance(4);
lab.net.probe("api.avtopark.test", 443);
const out = lab.eng.tryAuthorize("scan", "status.avtopark.test", "status sahifasini skanlash rejasi");
console.log(out.ok ? "ruxsat" : "rad etildi");
lab.eng.printLog();
```

```text
rad etildi
 vaqt             | amal | nishon               | natija | izoh
------------------+------+----------------------+--------+--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
 2026-03-02 09:00 | scan | api.avtopark.test    | ok     | lab.net (internet: 203.0.113.50) syn skan, 3 port
 2026-03-02 09:04 | scan | api.avtopark.test    | ok     | lab.net (internet: 203.0.113.50) probe syn 443
 2026-03-02 09:04 | scan | status.avtopark.test | RAD    | status.avtopark.test -> 203.0.113.80 uchinchi tomonga tegishli (status sahifasi (SaaS provayder, CNAME orqali)); mijozning nomi bo'lsa ham, uni sinash uchun egasining ruxsati kerak
```

Uchinchi qator qiymatli: status sahifasi nega sinalmagani yozilgan. Hisobotning "qamrovdan tashqarida qoldi" bo'limi shu yozuvlardan yig'iladi. Real ishda vaqt zonasi va vosita versiyasini ham qo'shasiz, model ularni yozmaydi.

### Himoyachi ko'rgan narsa bilan solishtirish

Endi firewall telemetriyasini logbook bilan bog'laymiz: firewall yozgan har ulanishning vaqti logbook'da bormi?

```pt run
const lab = pt.lab();
lab.net.scan(["api.avtopark.test", "www.avtopark.test"], { ports: [22, 443] });
const conns = lab.eng.events({ source: "fw", kind: "conn" });
pt.table(conns.map((e: { time: string; src: string; dst: string; data: { dport: number; action: string } }) => ({
  vaqt: e.time, src: e.src, dst: e.dst, port: e.data.dport, qaror: e.data.action,
})));
const logged = new Set(lab.eng.log.filter((l: { ok: boolean }) => l.ok).map((l: { time: string }) => l.time));
const orphan = conns.filter((e: { time: string }) => !logged.has(e.time));
console.log(`firewall yozuvi: ${conns.length}, logbook'da vaqti yo'q: ${orphan.length}`);
```

```text
 vaqt             | src          | dst           | port | qaror
------------------+--------------+---------------+------+--------
 2026-03-02 09:00 | 203.0.113.50 | 198.51.100.11 | 22   | deny
 2026-03-02 09:00 | 203.0.113.50 | 198.51.100.11 | 443  | allow
 2026-03-02 09:00 | 203.0.113.50 | 198.51.100.10 | 22   | reject
 2026-03-02 09:00 | 203.0.113.50 | 198.51.100.10 | 443  | allow
firewall yozuvi: 4, logbook'da vaqti yo'q: 0
```

To'rtta ulanish sinov manzilidan va logbook'dagi daqiqaga mos. Real tahlilda daqiqa tengligi yetarli emas: nishon, port va manzilni ham solishtiring va soat siljishi uchun kichik oraliq qoldiring. Agar mijoz logida sinov manzilidan logbook'da yo'q faollik chiqsa, buni darhol aniqlang: yo sizning yozuvingiz to'liq emas, yo kimdir sizning manbangizdan foydalanyapti.

### Dalil jurnalidagi tahrirni ko'rish

```pt run
const lab = pt.lab();
const items = [
  { id: "E-001", time: lab.eng.time, what: "api 443/tcp: open (syn-ack)" },
  { id: "E-002", time: "2026-03-02 09:05", what: "api 5432/tcp: filtered (javob yo'q)" },
  { id: "E-003", time: "2026-03-02 09:06", what: "api 22/tcp: filtered (javob yo'q)" },
];
let prev = "0".repeat(64);
const chain = items.map((e) => {
  const hash = pt.hash.sha256([prev, e.id, e.time, e.what].join("|"));
  const row = { ...e, prev, hash };
  prev = hash;
  return row;
});
pt.table(chain.map((r) => ({ id: r.id, vaqt: r.time, prev: r.prev.slice(0, 8), hash: r.hash.slice(0, 8) })));
const check1 = (rows: typeof chain) => rows.find((r) => pt.hash.sha256([r.prev, r.id, r.time, r.what].join("|")) !== r.hash)?.id ?? "buzilmagan";
console.log("asl:", check1(chain));
const edited = chain.map((r) => (r.id === "E-002" ? { ...r, what: "api 5432/tcp: open" } : r));
console.log("tahrirlangan:", check1(edited));
```

```text
 id    | vaqt             | prev     | hash
-------+------------------+----------+----------
 E-001 | 2026-03-02 09:00 | 00000000 | 7342816e
 E-002 | 2026-03-02 09:05 | 7342816e | f0377e18
 E-003 | 2026-03-02 09:06 | f0377e18 | c4e700cc
asl: buzilmagan
tahrirlangan: E-002
```

`E-002` dagi `filtered` ni `open` ga o'zgartirish darhol ko'rindi. Bu tekshiruv faqat yozuvning o'z hash'iga qaraydi, o'chirilgan yozuvni ko'rmaydi. Uni mashqda to'ldirasiz.

### Mashq: dalil zanjirini tekshirish

Zanjir aloqasini ham tekshiradigan funksiya yozing.

```pt run
type Row = { id: string; what: string; prev: string; hash: string };
const digest = (prev: string, id: string, what: string) => pt.hash.sha256([prev, id, what].join("|"));

function verify(rows: Row[]): string {
  for (const r of rows) {
    // TODO: zanjir aloqasini (prev) ham tekshiring
    if (digest(r.prev, r.id, r.what) !== r.hash) return r.id;
  }
  return "ok";
}

const zero = "0".repeat(64);
const a = { id: "E-001", what: "443 open", prev: zero, hash: digest(zero, "E-001", "443 open") };
console.log(verify([a]));
```

```pt test
const build = (whats: string[]) => {
  let p = "0".repeat(64);
  return whats.map((what, i) => {
    const id = `E-${i + 1}`;
    const hash = digest(p, id, what);
    const row = { id, what, prev: p, hash };
    p = hash;
    return row;
  });
};
const rows = build(["80 open", "22 filtered", "3389 filtered", "443 open"]);
check("butun zanjir ok", () => verify(rows) === "ok");
check("mazmun tahriri aniqlanadi", () => verify(rows.map((r, i) => (i === 2 ? { ...r, what: "3389 open" } : r))) === "E-3");
check("o'rtadagi yozuv o'chirilgan", () => verify(rows.filter((r) => r.id !== "E-2")) === "E-3");
check("birinchi yozuv o'chirilgan", () => verify(rows.slice(1)) === "E-2");
check("o'rin almashtirish", () => verify([rows[0], rows[2], rows[1], rows[3]]) === "E-3");
check("bo'sh ro'yxat", () => verify([]) === "ok");
```

## Qachon qo'llamaslik kerak

**Hamma narsani saqlash dalil yig'ish emas.** To'liq trafik yozuvi, butun baza nusxasi yoki barcha javob tanalari shaxsiy ma'lumot va sirlarni pentester omboriga ko'chiradi. Bu yangi risk, ba'zan huquqiy muammo. Topilmani isbotlaydigan eng kichik bo'lak yetadi.

**Laboratoriya natijasini production natijasi deb bermang.** Laboratoriyada ishlagan tekshiruv real tizimda oraliq qurilma, boshqa konfiguratsiya yoki patch tufayli boshqacha chiqadi. Yozing: qayerda kuzatildi.

**Vosita logiga to'liq tayanmang.** U qaysi parametr bilan ishlaganini yozishi mumkin, lekin kim va nega degan savolga javob bermaydi. Parametrlarda sir bo'lsa, log o'zi sizib chiqish manbasiga aylanadi.

**Forensika darajasidagi tartibni keraksiz joyda qo'llamang, kerak joyda esa o'zboshimchalik qilmang.** Oddiy pentest dalili uchun hash va logbook yetarli. Sinov paytida real hujum izi topilsa, ishni to'xtating va mijozning hodisaga javob jamoasiga bering: endi bu ularning dalili va uni o'zgartirmaslik muhim.

**Shaxsiy qurilma va ommaviy xizmatlardan foydalanmang.** Natijalarni shaxsiy bulutga yuklash, ommaviy onlayn dekoder yoki tahlil saytiga qo'yish mijoz ma'lumotini uchinchi tomonga beradi.

## Himoyachi nuqtai nazaridan

Mijoz tomonida ham shunga mos tartib kerak. Sinov manzillari va vaqt oynasi SOC'ga oldindan beriladi, lekin trafik butunlay allowlist qilinmaydi: aks holda aniqlash sinalmay qoladi va sinov manzilidan kelgan begona faollik ko'rinmaydi. Buning to'g'ri shakli: alert ishlaydi, analitik uni engagement jadvali bilan solishtiradi va natijani yozadi.

Engagement oxirida himoyachi uchun foydali ilova: logbook'ning nishon va vaqt bo'yicha ko'chirmasi. SOC shu bo'yicha o'z loglaridan qaysi amallar yozilgani, qaysilari yo'qligini tekshiradi (6-darsdagi detected, logged, missed). Sinov davomida yaratilgan vaqtinchalik akkaunt, fayl yoki qoida bo'lsa, ro'yxati va o'chirilganligi ham yoziladi (87-dars).

Mijoz pentester omboriga oid talablarni shartnomaga kiritadi: shifrlash, kirish huquqi, saqlash muddati, yo'q qilinganini tasdiqlash. Tekshirilmaydigan talab amalda bajarilmaydi, shuning uchun oxirida yozma tasdiq so'raladi.

## Xulosa

- Sinov stansiyasi, izolyatsiyalangan laboratoriya va mijoz muhiti ajratiladi; engagement'lar orasida muhit tozalanadi.
- Logbook har amalni, jumladan rad etilganini, vaqt zonasi, manba, nishon va natija bilan yozadi; soat sinxronlanadi.
- Dalil minimal, takrorlab tekshiriladigan va "kuzatildi, xulosa, gipoteza" darajalari ajratilgan bo'ladi.
- Hash yaxlitlikni ko'rsatadi, mazmun to'g'riligini emas; hash zanjiri tahrir va o'chirishni ochadi, oxirgi hash mustaqil joyda saqlanadi.
- Saqlash, uzatish va yo'q qilish shartnomada kelishiladi va qayd etiladi.
