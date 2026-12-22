---
n: 24
slug: tls-inventar
title: "TLS inventarizatsiyasi: protokol, shifr to'plamlari va sertifikatlar"
summary: "Tashkilotning barcha TLS endpoint'lari bo'yicha ro'yxat: protokol versiyalari, cipher suite'lar (IANA kodlari va Recommended belgisi), sertifikat subject, SAN, issuer va muddat. RFC 8996 va RFC 9325 talablari, TLS 1.3 ning farqi. Laboratoriyada besh xizmatni tekshirib, o'tib ketgan muddat, TLS 1.0, 3DES va o'zi imzolagan sertifikat topiladi va ustuvorlik beriladi."
duration: 55
sources:
  - id: rfc-9325
    note: "3.1-bo'lim: protokol versiyalari (SSL va TLS 1.0, 1.1 taqiqlangan, 1.2 majburiy, 1.3 tavsiya), 4.1: RSA key transport va kalit kuchi, 4.2: tavsiya etilgan TLS 1.2 to'plamlari va CBC sharti"
  - id: rfc-8996
    note: "TLS 1.0, TLS 1.1 va DTLS 1.0 ni bekor qilish: MUST NOT talablari, 2021"
  - id: rfc-8446
    note: "1.2-bo'lim: static RSA va AEAD bo'lmagan algoritmlar olib tashlangan, cipher suite tushunchasi o'zgargan; 4.2.1: supported_versions"
  - id: iana-tls
    note: "TLS Cipher Suites reyestri: to'plam kodlari va Recommended ustuni (Y, N, D)"
  - id: mozilla-tls
    note: "Server Side TLS tavsiyalari jamoatchilik saytiga ko'chirilgani (Modern va Intermediate profillari)"
  - id: rfc-9846
    note: "TLS 1.3 ning joriy hujjati (2026-yil iyul): RFC 8446 ni almashtiradi, protokol versiyasi o'sha 1.3"
quiz:
  - q: "Server `TLSv1.2` va `TLSv1.3` ni yoqqan, lekin 1.2 da `TLS_RSA_WITH_AES_128_CBC_SHA` ham bor. Asosiy muammo nima?"
    options:
      - "TLS 1.2 ning o'zi eskirib taqiqlangan, faqat 1.3 qolishi kerak"
      - "RSA key transport forward secrecy bermaydi: kalit sizsa trafik ochiladi"
      - "AES-128 kaliti juda qisqa: uni amalda to'liq tanlash bilan topish mumkin"
      - "TLS 1.3 yoqilgan serverda 1.2 ni ham yoqib qoldirish taqiqlangan"
    answer: 1
    explain: "RFC 9325 bo'yicha RSA key transport to'plamlari kelishuvda tanlanmasligi kerak (SHOULD NOT), sababi forward secrecy yo'qligi. TLS 1.2 majburiy qo'llab-quvvatlanadi, AES-128 esa yetarli."
  - q: "Sertifikatning issuer va subject maydonlari bir xil, SAN nishon nomiga mos. Mijoz brauzeri nima qiladi va nega?"
    options:
      - "SAN nishon nomiga mos kelgani uchun sertifikatni qabul qiladi"
      - "Trafik baribir shifrlangani uchun ogohlantirishsiz qabul qiladi"
      - "Ishonchli ildizga zanjir yo'qligi uchun rad etadi"
      - "Faqat TLS 1.0 ulanishida rad etib, yangilarida qabul qiladi"
    answer: 2
    explain: "SAN mosligi yetarli emas, zanjir ishonchli ildizgacha yetishi kerak. Shifrlash bo'lishi mumkin, lekin kim bilan shifrlanayotgani tasdiqlanmaydi, shuning uchun o'rtaga turib olgan tomon ham xuddi shunday sertifikat bera oladi."
  - q: "Laboratoriyada `vpn` da 16 kun, `dev-panel` da minus 93 kun qolgan. To'g'ri ustuvorlik qaysi?"
    options:
      - "Ikkalasi ham low, chunki hozircha trafik shifrlanib turibdi"
      - "`dev-panel` darhol, `vpn` esa muddatidan oldin rejalansin"
      - "`vpn` birinchi, chunki u muhimroq va muddati hali o'tib ketmagan"
      - "Hech biri: sertifikat muddati xavfsizlik topilmasi bo'lmaydi"
    answer: 1
    explain: "O'tgan muddat allaqachon buzilgan holat: tekshiruv muvaffaqiyatsiz bo'ladi va odamlar ogohlantirishni bosib o'tadi yoki avtomatlashtirilgan mijozda tekshiruv o'chiriladi. 16 kunlik esa rejalashtirsa bo'ladigan ish, lekin yangilash avtomatikasi yo'qligi ham topilma."
  - q: "IANA reyestrida to'plamning Recommended ustuni `D` bo'lsa, bu nimani bildiradi?"
    options:
      - "To'plam tavsiya etilmaydi (discouraged)"
      - "To'plam standart sozlamada default tanlov bo'ladi"
      - "To'plam faqat TLS 1.3 ulanishlari uchun ajratilgan"
      - "To'plam reyestrda eng kuchli toifaga kiritilgan"
    answer: 0
    explain: "`Y` tavsiya etilgan, `N` IETF tavsiyasiz, `D` esa tavsiya etilmaydi. 3DES va RSA key transport CBC to'plamlari laboratoriyada `D`."
  - q: "TLS 1.3 to'plami `TLS_AES_128_GCM_SHA256` nomida nega key exchange va sertifikat algoritmi yo'q?"
    options:
      - "TLS 1.3 da kalit almashinuvi yo'q, avvaldan ulashilgan kalit ishlatiladi"
      - "Nom qisqartirilgan: ikkalasi ham to'plam ichida qat'iy belgilab qo'yilgan"
      - "TLS 1.3 sertifikat ishlatmaydi, server kimligi hash orqali tasdiqlanadi"
      - "To'plam faqat AEAD va hash'ni belgilaydi, qolgani alohida kelishiladi"
    answer: 3
    explain: "RFC 8446 cipher suite tushunchasini o'zgartirgan: autentifikatsiya va kalit almashish record himoyasidan ajratilgan. Sertifikat va kalit almashish bor, ular boshqa kengaytmalar orqali kelishiladi."
  - q: "Inventarizatsiyada nima uchun faqat internetdagi 443 portni emas, 993, 8443 va ichki 636 ni ham tekshirish kerak?"
    options:
      - "Chunki TLS protokoli texnik jihatdan faqat shu uch portda ishlay oladi"
      - "TLS ko'p xizmatda ishlaydi, eski sozlama ko'pincha ikkilamchi portda qoladi"
      - "Chunki 443 portidagi sayt tez-tez yangilanadi va unda muammo bo'lmaydi"
      - "Chunki RFC 9325 inventarga faqat shu portlarni kiritishni talab qiladi"
    answer: 1
    explain: "Port ro'yxati skan natijasidan olinadi (19 va 22-darslar). Asosiy sayt tez-tez yangilanadi, unutilgan panel yoki pochta porti esa yillab eski holatda turadi."
task:
  title: "TLS sozlamasini baholash"
  prompt: |
    `assess(cfg)` funksiyasini yozing. `cfg`: `{ versions, suites, daysLeft, selfSigned }`. Natija muammo id'lari, alifbo tartibida:

    - `old-protocol`: `TLSv1.0` yoki `TLSv1.1` bor
    - `3des`: nomida `3DES` bo'lgan to'plam bor
    - `no-forward-secrecy`: `TLS_RSA_` bilan boshlanadigan to'plam bor
    - `cert-expired`: `daysLeft` manfiy
    - `cert-expiring`: `daysLeft` 0 dan 30 gacha (ikkalasi ham kiradi)
    - `self-signed`: `selfSigned` true
  lang: ts
  starter: |
    type Cfg = { versions: string[]; suites: string[]; daysLeft: number; selfSigned: boolean };

    function assess(cfg: Cfg): string[] {
      // TODO: qoidalarni to'ldiring
      const out: string[] = [];
      if (cfg.versions.includes("TLSv1.0")) out.push("old-protocol");
      if (cfg.daysLeft < 0) out.push("cert-expired");
      return out.sort();
    }

    console.log(assess({ versions: ["TLSv1.2"], suites: ["TLS_RSA_WITH_3DES_EDE_CBC_SHA"], daysLeft: 16, selfSigned: false }));
  solution: |
    type Cfg = { versions: string[]; suites: string[]; daysLeft: number; selfSigned: boolean };

    function assess(cfg: Cfg): string[] {
      const out: string[] = [];
      if (cfg.versions.some((v) => v === "TLSv1.0" || v === "TLSv1.1")) out.push("old-protocol");
      if (cfg.suites.some((s) => s.includes("3DES"))) out.push("3des");
      if (cfg.suites.some((s) => s.startsWith("TLS_RSA_"))) out.push("no-forward-secrecy");
      if (cfg.daysLeft < 0) out.push("cert-expired");
      else if (cfg.daysLeft <= 30) out.push("cert-expiring");
      if (cfg.selfSigned) out.push("self-signed");
      return out.sort();
    }

    console.log(assess({ versions: ["TLSv1.2"], suites: ["TLS_RSA_WITH_3DES_EDE_CBC_SHA"], daysLeft: 16, selfSigned: false }));
  solutionNotes: |
    - `TLS_RSA_` prefiksi muhim: `TLS_ECDHE_RSA_` to'plamlari RSA imzoni ishlatadi, lekin kalit almashish ephemeral.
    - Muddat qoidalari bir-birini istisno qiladi, shuning uchun `else if`.
    - `daysLeft` 0 bo'lsa sertifikat hali o'tmagan, lekin bugun tugaydi.
  checklist:
    - "TLSv1.1 ham old-protocol"
    - "ECDHE_RSA to'plami no-forward-secrecy emas"
    - "muddati o'tgan sertifikat cert-expiring emas"
    - "natija alifbo tartibida"
---

## Muammo

Mijoz "bizda hamma narsa HTTPS'da" deydi. Tekshiruvda esa asosiy sayt yaxshi, pochta porti eski shifr to'plamlarini qabul qiladi, VPN sertifikati ikki haftadan keyin tugaydi va unutilgan admin panel TLS 1.0 ni yoqib, o'zi imzolagan, muddati o'tgan sertifikat bilan turibdi. Hech kim bu to'rttasini bitta ro'yxatda ko'rmagan.

TLS'ni o'zi sozlashni AppSec kursining 18-darsida, handshake ichini Networking kursining 86-darsida ko'rgansiz. Bu darsda savol boshqa: tashkilotda TLS qayerlarda bor, har biri qaysi holatda va nimani birinchi tuzatish kerak. Javob inventarizatsiya jadvali: nom, port, protokol versiyalari, to'plamlar, sertifikat, muddat, egasi.

Keng tarqalgan xatolar: faqat 443 ni tekshirish, onlayn baholovchining harf bahosini topilma deb yozish va sertifikat muddatini "xavfsizlikka aloqasi yo'q operatsion ish" deb qoldirish.

## Asosiy g'oya

### Nima yoziladi

Har TLS endpoint uchun:

1. **Protokol versiyalari.** Server qabul qiladigan barcha versiyalar, nafaqat brauzeringiz tanlagani.
2. **Cipher suite'lar.** Har versiya uchun. TLS 1.2 va undan oldin to'plam kalit almashish, imzo, shifr va MAC'ni birga belgilaydi.
3. **Sertifikat.** Subject, SAN (Subject Alternative Name, mijoz nomni shu ro'yxatdan tekshiradi), issuer, amal muddati, kalit turi va uzunligi, imzo algoritmi.
4. **Kontekst.** Kim egasi, kim yangilaydi, qaysi mijozlar ulanadi. Eski qurilma sababli TLS 1.0 kerak bo'lsa, bu topilmani o'chirmaydi, lekin tuzatish rejasini o'zgartiradi.

### Standartlar nima deydi

RFC 8996 (2021) TLS 1.0, TLS 1.1 va DTLS 1.0 ni bekor qildi: ular kelishuvda tanlanmasligi shart. RFC 9325 (amaliy tavsiyalar, 2022) SSL 2.0, SSL 3.0, TLS 1.0 va 1.1 ni taqiqlaydi, TLS 1.2 ni majburiy qo'llab-quvvatlashni, TLS 1.3 ni esa tavsiya (SHOULD) darajasida talab qiladi va mavjud bo'lsa uni afzal ko'rishni shart qiladi.

TLS 1.3 ning o'zi RFC 8446 da e'lon qilingan; 2026-yil iyulida u RFC 9846 bilan almashtirildi (protokol versiyasi o'sha 1.3). Hisobotda yangi hujjatga havola bering. 1.3 da static RSA va AEAD bo'lmagan shifrlar olib tashlangan, shuning uchun uning to'plamlari faqat AEAD algoritmi va hash'ni nomlaydi.

## Chuqurroq: shifr to'plamlari va sertifikat

### IANA kodlari

Har to'plamning ikki baytli kodi bor va reyestrda `Recommended` ustuni bor: `Y` tavsiya etilgan, `N` tavsiya berilmagan, `D` tavsiya etilmaydi.

| Kod | To'plam | Recommended | Izoh |
|---|---|---|---|
| `0x13,0x01` | `TLS_AES_128_GCM_SHA256` | Y | TLS 1.3 |
| `0x13,0x02` | `TLS_AES_256_GCM_SHA384` | Y | TLS 1.3 |
| `0x13,0x03` | `TLS_CHACHA20_POLY1305_SHA256` | Y | TLS 1.3 |
| `0xC0,0x2B` | `TLS_ECDHE_ECDSA_WITH_AES_128_GCM_SHA256` | Y | TLS 1.2, AEAD |
| `0xC0,0x2F` | `TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256` | Y | TLS 1.2, AEAD |
| `0xC0,0x30` | `TLS_ECDHE_RSA_WITH_AES_256_GCM_SHA384` | Y | TLS 1.2, AEAD |
| `0xC0,0x13` | `TLS_ECDHE_RSA_WITH_AES_128_CBC_SHA` | N | forward secrecy bor, CBC |
| `0x00,0x2F` | `TLS_RSA_WITH_AES_128_CBC_SHA` | D | forward secrecy yo'q |
| `0x00,0x0A` | `TLS_RSA_WITH_3DES_EDE_CBC_SHA` | D | 3DES, forward secrecy yo'q |

Nomni o'qishda bir nozik joy bor. `TLS_ECDHE_RSA_...` dagi RSA faqat imzo: kalit ephemeral Diffie-Hellman bilan almashiladi, ya'ni forward secrecy bor. `TLS_RSA_...` da esa sessiya siri server ochiq kaliti bilan shifrlanadi (RSA key transport): server maxfiy kaliti keyinchalik sizsa, yozib olingan trafik ochiladi. RFC 9325 bunday to'plamlarni kelishmaslikni (negotiate qilmaslikni) tavsiya qiladi.

CBC to'plamlari haqida RFC 9325 4.2-bo'limi: `encrypt_then_mac` kengaytmasi kelishilmagan bo'lsa, ularni ishlatmaslik kerak. 3DES uchun esa kalit kuchi mezoni ishlaydi: 128 bitdan past kuchli to'plamlarni muhokama qilmaslik tavsiya etiladi, 3DES esa 112 bit atrofida kuch beradi.

### Sertifikat tekshiruvi

Mijoz uchta savol beradi: zanjir ishonchli ildizgacha boradimi, hozir amal muddati ichidami, va so'ralgan nom SAN ro'yxatidami (batafsil Networking kursining 87-darsida). Inventarda har uchtasi alohida ustun. Muddat bo'yicha ikki topilma: o'tib ketgan (hozir buzilgan) va yaqinda tugaydigan (rejalashtirish kerak). Ikkalasining ildizi ko'pincha bitta: yangilash avtomatik emas (Networking kursining 90-darsida ACME).

Ichki CA sertifikati internetdan ochiq mijozga ishonchsiz ko'rinadi, lekin ichki xizmat uchun to'g'ri bo'lishi mumkin. O'zi imzolagan sertifikat (issuer va subject bir xil) esa hech qanday zanjir bermaydi.

Mozilla'ning Server Side TLS tavsiyalari jamoatchilik saytiga ko'chirilgan va Modern, Intermediate profillarini beradi. Profil "hozirgi mijozlarim kimlar" degan savolga javob sifatida tanlanadi, shunchaki eng qat'iysi emas.

### Inventar manbalari

Skan faqat siz so'ragan portni ko'radi. To'liq ro'yxat uch manbadan yig'iladi va ular bir-biri bilan solishtiriladi. Certificate Transparency loglari (11-dars) tashkilot nomiga qanday sertifikatlar berilganini ko'rsatadi: bu yerda unutilgan subdomenlar chiqadi. Port skani va versiya aniqlash qaysi portda TLS javob berayotganini ko'rsatadi. Ichki CA va sertifikat boshqaruv tizimi esa kim, qachon va kimga sertifikat berganini biladi. Uchalasida ham uchraydigan nom sog'lom; CT'da bor, lekin skanda yo'q nom o'chirilgan yoki yashirin xizmat; skanda bor, lekin boshqaruv tizimida yo'q sertifikat qo'lda o'rnatilgan va yangilanmay qoladi.

SNI (server name indication) ham inventarga ta'sir qiladi: bitta IP va portda bir nechta nom turishi va har biriga boshqa sertifikat berilishi mumkin. Shuning uchun faqat IP bo'yicha tekshiruv yetarli emas, nom bilan ulanish kerak. Pochta protokollarida yana bir holat bor: 25 va 587-portlarda ulanish ochiq matnda boshlanib, keyin `STARTTLS` buyrug'i bilan TLS'ga o'tadi. Bunday portlar laboratoriya modelida tekshirilmaydi, real inventarda esa alohida qatorga yoziladi.

## Misol: laboratoriyada inventar

> **Ta'lim maqsadida.** TLS endpoint'larini inventarizatsiya qilish (ClientHello yuborish) faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda uni faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

### Besh endpoint, bitta jadval

```pt run
const lab = pt.lab();
const list: [string, number][] = [["www", 443], ["api", 443], ["mail", 993], ["vpn", 443], ["dev-panel", 8443]];
pt.table(list.map(([name, port]) => {
  const r = lab.net.tls(name + ".avtopark.test", port);
  if (!r.ok) return { endpoint: name, versiyalar: r.reason };
  return {
    endpoint: name + ":" + port,
    versiyalar: r.versions.map((v) => v.replace("TLSv", "")).join(" "),
    kun: r.daysLeft,
    muammolar: r.issues.filter((i) => i.severity !== "info").map((i) => i.id).join(" ") || "-",
  };
}));
```

```text
 endpoint       | versiyalar  | kun | muammolar
----------------+-------------+-----+-------------------------------------------------------------------
 www:443        | 1.3 1.2     | 43  | -
 api:443        | 1.3 1.2     | 60  | -
 mail:993       | 1.2         | 17  | cbc cert-expiring
 vpn:443        | 1.2         | 16  | no-forward-secrecy cbc cert-expiring
 dev-panel:8443 | 1.0 1.1 1.2 | -93 | old-protocol 3des no-forward-secrecy cbc cert-expired self-signed
```

`www` va `api` da muammo yo'q. `mail` da TLS 1.3 yo'q (`info` darajasida, jadvaldan olib tashladik), CBC to'plami bor va sertifikat 17 kundan keyin tugaydi. `vpn` da forward secrecy'siz to'plam ham bor. `dev-panel` deyarli barcha muammoni yig'gan.

### Bitta endpoint'ni ochib ko'rish

```pt run
const lab = pt.lab();
const r = lab.net.tls("dev-panel.avtopark.test", 8443);
if (r.ok) {
  for (const s of r.suites["TLSv1.0"]) console.log(s.id, s.name);
  console.log(r.cert.subject, "| issuer:", r.cert.issuer, "|", r.cert.notAfter);
  for (const i of r.issues) console.log(i.severity.padEnd(6), i.id);
}
```

```text
0x002F TLS_RSA_WITH_AES_128_CBC_SHA
0x000A TLS_RSA_WITH_3DES_EDE_CBC_SHA
CN=fleetpanel.local | issuer: CN=fleetpanel.local | 2025-11-30
medium old-protocol
info   no-tls13
medium 3des
low    no-forward-secrecy
low    cbc
high   cert-expired
medium self-signed
```

`fleetpanel.local` subject va issuer bir xil: o'zi imzolagan. Hisobotda har biri alohida topilma bo'lishi shart emas. Mijozga bitta ish ko'rinishida berish foydaliroq: panelni internetdan yoping (u "unutilgan" sinov paneli), agar kerak bo'lsa, ishonchli sertifikat va TLS 1.2/1.3 bilan qayta sozlang. 3DES topilmasidagi `CVE-2016-2183` laboratoriya izohida keltirilgan; hisobotga CVE yozishdan oldin uni NVD'dan tekshiring.

### Himoyachi nimani ko'radi

```pt run
const lab = pt.lab();
lab.net.tls("www.avtopark.test");
lab.net.tls("dev-panel.avtopark.test", 8443);
for (const e of lab.eng.telemetry) console.log(e.source, e.kind, e.host, e.data.dport, e.data.note ?? e.data.action);
for (const f of lab.net.findings()) console.log(f.severity, f.id.replace("NET-TLS-", ""));
```

```text
fw conn www.avtopark.test 443 allow
web app-connect www.avtopark.test 443 TLS ClientHello (inventarizatsiya)
fw conn dev-panel.avtopark.test 8443 allow
web app-connect dev-panel.avtopark.test 8443 TLS ClientHello (inventarizatsiya)
medium dev-panel-8443-old-protocol
medium dev-panel-8443-3des
low dev-panel-8443-no-forward-secrecy
low dev-panel-8443-cbc
high dev-panel-8443-cert-expired
medium dev-panel-8443-self-signed
```

Har tekshiruv firewall yozuvi va xizmat logida "ClientHello" ulanishini qoldirdi. Bitta endpoint'dagi bir nechta to'plamni sinash real vositada ko'p handshake yuboradi, shuning uchun loglarda ketma-ket, yarim qolgan ulanishlar ko'rinadi.

### Mashq: sozlamani baholash

```pt run
type Cfg = { versions: string[]; suites: string[]; daysLeft: number; selfSigned: boolean };

function assess(cfg: Cfg): string[] {
  // TODO: qoidalarni to'ldiring
  const out: string[] = [];
  if (cfg.versions.includes("TLSv1.0")) out.push("old-protocol");
  if (cfg.daysLeft < 0) out.push("cert-expired");
  return out.sort();
}

console.log(assess({ versions: ["TLSv1.2"], suites: ["TLS_RSA_WITH_3DES_EDE_CBC_SHA"], daysLeft: 16, selfSigned: false }));
```

```pt test
const base = { versions: ["TLSv1.2"], suites: ["TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256"], daysLeft: 90, selfSigned: false };
check("toza sozlamada muammo yo'q", () => assess(base).length === 0);
check("TLSv1.1 ham eskirgan", () => assess({ ...base, versions: ["TLSv1.1", "TLSv1.2"] }).join() === "old-protocol");
check("RSA key transport va 3DES", () => assess({ ...base, suites: ["TLS_RSA_WITH_3DES_EDE_CBC_SHA"] }).join() === "3des,no-forward-secrecy");
check("30 kun qolgani tugayapti", () => assess({ ...base, daysLeft: 30 }).join() === "cert-expiring");
check("o'tgan va o'zi imzolagan", () => assess({ ...base, daysLeft: -5, selfSigned: true }).join() === "cert-expired,self-signed");
```

## Qachon qo'llamaslik kerak

**Egasi boshqa bo'lgan endpoint.** CDN va SaaS manzillaridagi sertifikat sizning nomingizni ko'rsatsa ham, server provayderniki (3-dars). CT logidan ko'rish passiv, unga ulanib sinash esa ruxsat talab qiladi.

**Har past topilmani shoshilinch deb yozish.** CBC to'plami va o'tgan muddatli sertifikat bir xil og'irlikda emas. Ta'sirni mijoz turi, tarmoq joylashuvi va ma'lumot qiymati bo'yicha baholang.

**Onlayn skanerga ichki nomlarni yuborish.** Tashqi servis endpoint nomlarini o'zida saqlashi va ochiq ko'rsatishi mumkin. Mijoz bilan kelishmasdan ichki ma'lumot uchinchi tomonga berilmaydi.

**Eski mijozlarni hisobga olmasdan o'chirish tavsiyasi.** TLS 1.0 ni o'chirish to'g'ri, lekin avval kim ishlatayotganini log'dan o'lchash kerak, aks holda GPS qurilmalari ulanmay qoladi.

**Sertifikat muddati yaxshi degani xavfsiz degani emas.** Inventar ilova zaifliklarini, avtorizatsiyani va kalit saqlashni tekshirmaydi.

## Himoyachi nuqtai nazaridan

Inventarni bir martalik emas, doimiy qiling: CT loglari (nima berilgan), skan natijasi (nima ishlayapti) va sertifikat yangilash tizimi (nima yangilanadi) solishtiriladi. Muddatga 30 va 14 kun qolganda alert, avtomatik yangilash va yangilangandan keyin xizmat haqiqatan yangi sertifikatni berayotganini tekshirish kerak. Protokol siyosati konfiguratsiya kodida saqlanadi, shunda yangi server eski default bilan chiqib qolmaydi.

Tizim egasi o'z serverini shunday tekshiradi (himoyachi buyrug'i):

```bash
openssl x509 -in /etc/nginx/certs/www.pem -noout -subject -issuer -enddate -ext subjectAltName
```

Hisobotda har qator: endpoint, holat, dalil (versiya ro'yxati, to'plam nomi, `notAfter`), tavsiya va egasi. Retestda o'sha jadval qayta to'ldiriladi.

## Xulosa

- TLS inventari barcha portlarni qamraydi: sayt, pochta, panel, LDAPS.
- RFC 8996 va 9325: TLS 1.0 va 1.1 yo'q, 1.2 majburiy, 1.3 tavsiya; TLS 1.3 ning joriy hujjati RFC 9846.
- `TLS_RSA_` to'plamlari forward secrecy bermaydi; `ECDHE_RSA` beradi.
- Sertifikatda zanjir, muddat va SAN alohida tekshiriladi.
- Topilmalarni egasi va ustuvorligi bilan bitta ish rejasiga yig'ing.
