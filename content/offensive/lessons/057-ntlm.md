---
n: 57
slug: ntlm
title: "NTLM va uning zaif tomonlari"
summary: "NTLM challenge-response'ning uch xabari, nega u server haqiqiyligini tasdiqlamaydi va relay xavfi qanday paydo bo'ladi, SMB signing, LDAP signing, channel binding va EPA bilan himoya, NTLM'ning eskirishi. Laboratoriyada serverlar konfiguratsiyasi auditi va NTLM kirishining 4776 va 4624 izlari."
duration: 55
sources:
  - id: ms-ntlm
    note: "NTLM qo'llanish holatlari va undan foydalanishni kamaytirish tavsiyasi, Kerberos ustunligi"
  - id: ms-nlmp
    note: "NEGOTIATE, CHALLENGE va AUTHENTICATE xabarlari, maydon nomlari, challenge-response va MIC"
  - id: ms-smb-signing
    note: "SMB imzolash siyosatlari: RequireSecuritySignature, SMB2 da EnableSecuritySignature e'tiborga olinmaydi"
  - id: ms-ldap-signing
    note: "DC'da LDAP signing talabini yoqish va imzosiz bind'larni 2886-2889 hodisalari bilan topish"
  - id: ms-deprecated-features
    note: "NTLM'ning eskirgan deb e'lon qilinishi va NTLMv1 olib tashlanishi"
  - id: ms-ldap-channel-binding
    note: "LDAP channel binding va 3039-3041, 3074, 3075 hodisalari"
quiz:
  - q: "NTLM'da server parolni ko'rmaydi. Nega relay baribir mumkin?"
    options:
      - "Server parolni ochiq matnda oladi va uni boshqa xizmatda qayta kiritib ishlatadi"
      - "NTLM javobi qaysi serverga ekanini isbotlamaydi: imzo yoki binding bo'lmasa, uzatiladi"
      - "Server challenge'i doimiy bo'ladi, shuning uchun eski javobni istalgan payt takrorlash mumkin"
      - "Relay zaif parolga tayanadi: oraliqdagi kishi javobdan parolni topib, o'zi qayta autentifikatsiya qiladi"
    answer: 1
    explain: "Relay'da parol taxmin qilinmaydi va ochilmaydi: javob boshqa sessiyaga ko'chiriladi. Himoya sessiyani kanalga yoki sessiya kalitiga bog'lash: signing, channel binding, EPA. Challenge har safar yangi bo'ladi, shuning uchun bu takrorlash (replay) emas, uzatish."
  - q: "Skaner `fs01` uchun \"SMB signing majburiy emas\" dedi. Eng to'g'ri tavsiya?"
    options:
      - "Serverni internetdan uzish kifoya: relay ichki tarmoqdan bajarilmaydi, boshqa chora kerak emas"
      - "Domen parollari uzunligini oshirish: uzun parol uzatilgan sessiyani server rad etishiga olib keladi"
      - "SMB'da NTLM qolsin, Kerberos'ni o'chirib qo'yish: shunda ticket'ni boshqa sessiyaga uzatib bo'lmaydi"
      - "SMB signing'ni `(always)` siyosati bilan majburiy qilish, klientlarni sinash va qayta o'lchash"
    answer: 3
    explain: "Muammo autentifikatsiyani boshqa sessiyaga uzatish bo'lgani uchun, parol uzunligi yordam bermaydi. SMB signing majburiy bo'lsa uzatilgan sessiya imzolay olmaydi. Siyosatdan keyin eski qurilmalar tekshiriladi va natija qayta o'lchanadi."
  - q: "DC'da `4776` hodisasi nimani bildiradi?"
    options:
      - "NTLM bilan credential tekshirilgani va uning manbasi"
      - "DC akkauntga Kerberos TGT bergani va so'ralgan shifr turi"
      - "Xavfsizlik guruhiga yangi a'zo qo'shilgani va kim qo'shgani"
      - "Katalogdagi obyekt o'chirilgani va amalni bajargan akkaunt"
    answer: 0
    explain: "4776 hisob ma'lumoti NTLM bilan tekshirilganda, muvaffaqiyatli va muvaffaqiyatsiz holatda ham, akkauntga ishonchli kompyuterda (domen akkaunti uchun DC) yoziladi. TGT 4768, guruh a'zoligi 4728/4732/4756."
  - q: "LDAP signing talab qilinmaydigan DC'da administrator avval nima qilishi kerak?"
    options:
      - "Talabni darhol yoqib, imzosiz ishlayotgan barcha LDAP trafikini bir yo'la to'sib qo'yish"
      - "389-portni ochiq qoldirib, LDAPS portini yopish, chunki imzo muammosi TLS'da paydo bo'ladi"
      - "Imzosiz bind qilayotganlarni 2887, 2889 bilan topib tuzatib, talabni yoqish"
      - "Avval domenda account lockout'ni o'chirish, chunki imzo talabi akkauntlarni bloklab qo'yadi"
    answer: 2
    explain: "Talabni darhol yoqish imzosiz ishlayotgan dasturlarni sindiradi. 2887 24 soatlik yig'ma, 2889 klient manzili va identifikatorini beradi. Keyin siyosat `Require signing` qilinadi va rad etilganlar 2888 da ko'rinadi."
  - q: "Microsoft NTLM haqida 2024 yilda nima e'lon qilgan?"
    options:
      - "Barcha NTLM versiyalari deprecated; NTLMv1 24H2 va Server 2025 da olib tashlangan"
      - "NTLM barcha versiyalari bilan 24H2 va Server 2025 da butunlay o'chirilgan va ishlamaydi"
      - "NTLMv1 olib tashlangan, NTLMv2 esa asosiy protokol sifatida yangi funksiyalar oladi"
      - "LANMAN va NTLMv1 eskirgan deb topilgan, NTLMv2 esa faol rivojlantirishda qoladi"
    answer: 0
    explain: "Microsoft'ning deprecated features sahifasida 2024 iyunida barcha NTLM versiyalari faol rivojlantirilmasligi e'lon qilingan, NTLMv1 esa 24H2 va Server 2025 da olib tashlangan. NTLMv2 hali ishlaydi, shuning uchun uni yo'qotish rejalanadi."
task:
  title: "Relay'ga ochiq sozlamalarni topish"
  prompt: |
    `gaps(servers)` funksiyasini yozing. Har serverda `host`, `dc`, `smbSigningRequired`, ixtiyoriy `ldapSigningRequired` va `ldapChannelBinding` bor. Har kamchilik uchun `"host:protokol:daraja"` satrini qaytaring:

    - `smbSigningRequired` false: protokol `smb`.
    - `ldapSigningRequired` aniq `false`: `ldap`; `ldapChannelBinding` aniq `false`: `ldaps`. Maydon yo'q bo'lsa (DC bo'lmagan server) tekshirilmaydi.
    - daraja: DC uchun `high`, qolganlar uchun `medium`.
    - Natija: avval `high`, keyin `medium`; ichida alifbo tartibida.
  lang: ts
  starter: |
    type S = { host: string; dc?: boolean; smbSigningRequired: boolean; ldapSigningRequired?: boolean; ldapChannelBinding?: boolean };

    function gaps(servers: S[]): string[] {
      // TODO: LDAP tekshiruvlari va tartib yo'q
      return servers.filter((s) => !s.smbSigningRequired).map((s) => `${s.host}:smb:medium`);
    }

    console.log(gaps([{ host: "fs01", smbSigningRequired: false }]));
  solution: |
    type S = { host: string; dc?: boolean; smbSigningRequired: boolean; ldapSigningRequired?: boolean; ldapChannelBinding?: boolean };

    function gaps(servers: S[]): string[] {
      const out: string[] = [];
      for (const s of servers) {
        const level = s.dc ? "high" : "medium";
        if (!s.smbSigningRequired) out.push(`${s.host}:smb:${level}`);
        if (s.ldapSigningRequired === false) out.push(`${s.host}:ldap:${level}`);
        if (s.ldapChannelBinding === false) out.push(`${s.host}:ldaps:${level}`);
      }
      const rank = (x: string) => (x.endsWith(":high") ? 0 : 1);
      return out.sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
    }

    console.log(gaps([{ host: "fs01", smbSigningRequired: false }]));
  solutionNotes: |
    - `=== false` yo'q maydonni (`undefined`) kamchilik deb hisoblamaydi: a'zo serverda LDAP xizmati yo'q.
    - Daraja serverning roliga bog'liq: DC'ga relay domen ustidan ta'sir berishi mumkin.
    - Real auditda natijani o'lchov bilan tasdiqlang: GPO'da yozilgani amalda qo'llanmagan bo'lishi mumkin (55-dars).
  checklist:
    - "yo'q maydon kamchilik emas"
    - "DC kamchiliklari ro'yxat boshida"
    - "har protokol alohida satr"
    - "yaxshi sozlangan server ro'yxatda yo'q"
---

## Muammo

Avtopark'da Kerberos bor, lekin trafikda hali ham NTLM uchraydi: eski printer, IP manzil bilan ochilgan fayl ulashmasi, domenga qo'shilmagan qurilma, bir nechta dastur. Administrator so'raydi: "NTLM shunchaki eski protokol emasmi? Parollar kuchli bo'lsa nima xavf bor?" Javob: xavfning bir qismi parolga umuman bog'liq emas.

Tester ikki xatoga yo'l qo'yadi. Birinchisi: "NTLM yoqilgan" deb o'zi topilma yozadi, qaysi server nimani talab qilmasligi va oqibati ko'rsatilmaydi. Ikkinchisi: relay'ni "ko'rsatish" uchun production'da trafikni ushlab uzatadi, bu esa uzilish va ruxsatsiz kirish xavfi. Audit uchun konfiguratsiya va hodisa dalili yetarli.

## Asosiy g'oya

NTLM - **challenge-response** autentifikatsiyasi (MS-NLMP). Parol tarmoqqa yuborilmaydi; o'rniga uch xabar almashinadi:

1. `NEGOTIATE_MESSAGE` - mijoz imkoniyatlarini bildiradi.
2. `CHALLENGE_MESSAGE` - server tasodifiy son (`ServerChallenge`) va o'z ma'lumotini yuboradi.
3. `AUTHENTICATE_MESSAGE` - mijoz parolidan kelib chiqqan kalit bilan javob (`NtChallengeResponse`) va `MIC` (xabarlar yaxlitligi kodi) yuboradi.

Server domen akkauntini o'zi tekshira olmaydi, chunki parol hash'ini saqlamaydi: javobni domain controller'ga uzatadi (Netlogon orqali), DC tekshiradi. DC'ga shunday tekshiruv `4776` bilan yoziladi.

```mermaid
sequenceDiagram
  participant C as Mijoz
  participant S as Server
  participant D as DC
  C->>S: NEGOTIATE_MESSAGE
  S-->>C: CHALLENGE_MESSAGE
  C->>S: AUTHENTICATE_MESSAGE
  S->>D: tekshirish so'rovi
  D-->>S: natija va guruhlar
```

Kerberos'dan farqi: NTLM'da mijoz server haqiqiy ekanini tasdiqlatmaydi (mutual authentication yo'q), KDC ticket bergan aniq SPN ham yo'q. Shuning uchun xabarlar qaysi server uchun mo'ljallanganini protokolning o'zi qat'iy bog'lamaydi.

### Relay xavfi qanday paydo bo'ladi

**NTLM relay** - tushuncha darajasida: kimdir mijoz va haqiqiy server orasiga tushib, mijozning xabarlarini boshqa xizmatga uzatadi. Xizmat uzatilgan javobni to'g'ri deb qabul qiladi va sessiya mijoz nomidan ochiladi. Bunda parol taxmin qilinmaydi va ochilmaydi, shuning uchun parol kuchi himoya emas.

Relay uchun shartlar:

- mijoz hujumchi nazoratidagi manzilga autentifikatsiya boshlaydi;
- nishon xizmat NTLM qabul qiladi;
- nishonda sessiya kanalga bog'lanmagan: signing, channel binding yoki EPA talab qilinmaydi.

Uchinchi shart mijozning tekshiradigan va tuzata oladigan qismi. Shu sababli auditning asosiy savoli: "qaysi xizmat imzosiz yoki bog'lanishsiz NTLM qabul qiladi?" (ATT&CK T1557.001).

### NTLM qachon paydo bo'ladi

Domen ichida Kerberos asosiy protokol, lekin Negotiate mexanizmi uni ishlata olmaganda NTLM'ga qaytadi. Odatdagi sabablar:

- xizmatga nom o'rniga IP manzil bilan ulanish;
- SPN yo'q yoki noto'g'ri akkauntga yozilgan;
- klient yoki server domenga qo'shilmagan (workgroup), lokal akkaunt ishlatiladi;
- klient DC'ga yeta olmaydi;
- dasturga NTLM qattiq yozib qo'yilgan yoki eski qurilma Kerberos bilmaydi.

Har sababning tuzatishi boshqa: birinchisida FQDN, ikkinchisida SPN, beshinchisida dastur yangilanishi. Shu sababli "NTLM'ni o'chiring" degan bitta tavsiya ishlamaydi, sababma-sabab ro'yxat kerak.

### NT hash bilan bog'liq xavf

NTLM javobini hisoblash uchun parolning o'zi emas, undan olingan NT hash yetarli (48-darsda ko'rilgan tuzsiz MD4 qiymati). Demak NT hash parol bilan teng kuchdagi sir: uni egallagan kishi parolni bilmasdan NTLM autentifikatsiyasidan o'tishi mumkin (ATT&CK T1550.002, Pass the Hash). Kurs buni faqat konfiguratsiya xavfi sifatida ko'radi: bir xil lokal administrator paroli ko'p kompyuterda bo'lsa, bitta kompyuterdagi buzilish hammasiga tarqaladi. Himoya: har kompyuterda boshqacha, avtomatik almashtiriladigan lokal parol (LAPS), lokal akkauntlarning tarmoq orqali kirishini cheklash va imtiyozli akkauntlarni quyi tier'ga kiritmaslik.

## Chuqurroq: himoya qatlamlari va eskirish

### Versiyalar

| Protokol | Holati | Auditda |
|---|---|---|
| LM va NTLMv1 | juda zaif; NTLMv1 yangi Windows versiyalaridan olib tashlangan | uchrasa alohida topilma |
| NTLMv2 | ishlaydi, lekin deprecated | kim va nega ishlatishi ro'yxatga olinadi |
| Kerberos | afzal protokol | SPN va vaqt to'g'riligi tekshiriladi |

NTLMv2 javobi klient va server tasodifiy sonlarini hamda nishon ma'lumotini o'z ichiga oladi, shuning uchun eski versiyalardan ancha mustahkam. Lekin zaif parolda ushlangan javob ustida oflayn taxmin xavfi qoladi va relay muammosini u yechmaydi. Eski qurilma sabab LAN Manager darajasi pasaytirilgan bo'lsa, bu GPO'da ko'rinadi va hisobotga kiradi.

### Protokol bo'yicha himoya

| Xizmat | Himoya | Sozlama |
|---|---|---|
| SMB (445) | signing majburiy | `Microsoft network server: Digitally sign communications (always)` |
| LDAP (389) | signing majburiy | `Domain controller: LDAP server signing requirements` |
| LDAPS (636) | channel binding | `Domain controller: LDAP server channel binding token requirements` |
| HTTP (IIS va boshqa) | HTTPS va Extended Protection for Authentication (EPA) | xizmat sozlamasi |

**SMB signing** (25-darsda ko'rdik) har xabarga sessiya kaliti bilan imzo qo'yadi. Uzatilgan sessiyada hujumchida kalit yo'q. Versiyalar farqli: Windows 11 24H2 (Enterprise, Pro, Education) ham chiquvchi, ham kiruvchi imzoni talab qiladi; Windows Server 2025 faqat chiquvchini; Home nashri hech birini. Demak "yangi Windows" o'z-o'zidan server tomonda himoyalangan degani emas.

**LDAP signing** bo'yicha Windows Server 2025 dagi yangi AD o'rnatishlarida talab standart yoqilgan, yangilangan (upgrade) serverlarda esa eski siyosat saqlanadi. **Channel binding** (CBT) TLS kanalining belgisini autentifikatsiyaga qo'shadi: uzatilgan sessiya boshqa TLS kanalida bo'lgani uchun rad etiladi. Server 2025 yangi o'rnatishlarida standart "When supported", Server 2022 va oldingisida "Never". "When supported" CBT'ni qo'llamaydigan klientlarni hali ham o'tkazadi; to'liq himoya "Always" darajasida.

### Kuzatish hodisalari

- DC'da imzosiz va ochiq matnli bind'lar: `2886` (xizmat boshlanganda ogohlantirish), `2887` (24 soatlik ruxsat etilganlar yig'masi), `2888` (rad etilganlar), `2889` (har klient manzili va identifikatori, diagnostika darajasi oshirilganda). Ular Directory Service logida.
- Channel binding: `3039`, `3040`, `3041`, yangi yangilanishlarda `3074` va `3075`.
- NTLM tekshiruvlari: DC Security logidagi `4776`; NTLM audit siyosatlari yoqilsa NTLM Operational logidagi `8004`.

### NTLM'ning holati

Microsoft 2024 yil iyunida NTLM'ning barcha versiyalarini deprecated deb e'lon qildi; NTLMv1 Windows 11 24H2 va Windows Server 2025 dan olib tashlangan. NTLMv2 hali ishlaydi. Shu sababli rejaning mantig'i: avval kim ishlatayotganini o'lchash, keyin Kerberos'ga o'tkazish (SPN, FQDN bilan ulanish), keyin cheklash. Faqat "o'chirib qo'yamiz" deyish dasturlarni sindiradi.

### Autentifikatsiyaga majburlash

Relay uchun mijoz hujumchi nazoratidagi manzilga murojaat qilishi kerak. Bunga foydalanuvchini havolaga bosdirish shart emas: ba'zi Windows xizmatlari tashqi so'rov bo'yicha boshqa manzilga o'z kompyuter akkaunti nomidan ulanishi mumkin, nomlarni noto'g'ri hal qiluvchi eski mahalliy protokollar ham shunday imkon beradi. Auditor buni sinab ko'rmaydi; u keraksiz xizmatlar o'chirilgani, chiquvchi SMB chegaralangani va nom hal qilishning eski usullari o'chirilganini tekshiradi. Chiquvchi 445-portni tarmoq chegarasida yopish arzon va samarali choralardan biri.

### Topilmani qanday yozish kerak

Yaxshi yozuv to'rt narsani aytadi: qaysi server va protokol, o'lchangan sozlama qiymati, shart bajarilganda nima bo'lishi va tuzatishni qanday tekshirish. Masalan: "`fs01` da SMB signing talab qilinmaydi (`RequireSecuritySignature` = 0). Domen foydalanuvchisining autentifikatsiyasi ushbu serverga uzatilsa, sessiya uning nomidan ochiladi. Retest: siyosat qo'llangandan keyin qiymat 1 va imzosiz klient rad etiladi." Ta'sir haqida isbotlanmagan gap yozilmaydi: relay amalga oshirilmagan, shart konfiguratsiyadan ko'rilgan, buni aniq ayting.

## Misol: serverlar auditi va NTLM izlari

> **Ta'lim maqsadida.** NTLM sozlamalarini tekshirish va sinov kirishlari faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda buni egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish 278-2 (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Uchala xabarning maydonlarini ko'ramiz (qiymatlarsiz, ramziy), keyin har serverning imzolash sozlamalarini `pt.ntlm.relayCheck` bilan baholaymiz. Bu tekshiruv hech narsa yubormaydi: u faqat konfiguratsiyani tahlil qiladi.

```pt run
const lab = pt.lab();
for (const m of pt.ntlm.flow({ user: "b.aliyev", server: "fs01" })) console.log(m.msg.padEnd(22), Object.keys(m.fields).length, "maydon");
const rows: any[] = [];
for (const s of lab.ad.servers()) {
  const checks: any[] = [["smb", { protocol: "smb", signingRequired: s.smbSigningRequired }]];
  if (s.ldapSigningRequired !== undefined) checks.push(["ldap", { protocol: "ldap", signingRequired: s.ldapSigningRequired }]);
  if (s.ldapChannelBinding !== undefined) checks.push(["ldaps", { protocol: "ldaps", channelBinding: s.ldapChannelBinding }]);
  for (const [p, cfg] of checks) rows.push({ server: s.host.split(".")[0], protokol: p, ochiq: pt.ntlm.relayCheck(cfg).relayable ? "HA" : "yo'q" });
}
pt.table(rows);
```

```text
NEGOTIATE_MESSAGE      3 maydon
CHALLENGE_MESSAGE      6 maydon
AUTHENTICATE_MESSAGE   10 maydon
 server | protokol | ochiq
--------+----------+-------
 dc01   | smb      | yo'q
 dc01   | ldap     | HA
 dc01   | ldaps    | HA
 fs01   | smb      | HA
 ws-101 | smb      | HA
 ws-102 | smb      | HA
 ws-103 | smb      | HA
```

`dc01` SMB bo'yicha himoyalangan, lekin LDAP va LDAPS bo'yicha ochiq: DC'da aynan shu eng jiddiy topilma, chunki LDAP orqali katalog o'zgartiriladi. A'zo server va ish stollarida SMB signing majburiy emas.

Endi NTLM bilan kirish qanday iz qoldirishini ko'ramiz. Ikkita urinish: biri to'g'ri parol bilan, biri noto'g'ri.

```pt run
const lab = pt.lab();
lab.ad.logon({ user: "b.aliyev", computer: "fs01", pkg: "NTLM", from: "ws-102" });
lab.ad.logon({ user: "b.aliyev", computer: "fs01", pkg: "NTLM", from: "ws-102", ok: false });
for (const e of lab.eng.events({ source: "dc" }))
  console.log(e.data.eventId, e.host.split(".")[0].padEnd(5), e.data.TargetUserName, "status=" + (e.data.Status ?? "-"), "pkg=" + (e.data.AuthenticationPackageName ?? "-"), "ws=" + (e.data.Workstation ?? e.data.WorkstationName));
```

```text
4776 dc01  b.aliyev status=0x0 pkg=- ws=WS-102
4624 fs01  b.aliyev status=- pkg=NTLM ws=WS-102
4776 dc01  b.aliyev status=0xc000006a pkg=- ws=WS-102
4625 fs01  b.aliyev status=0xc000006d pkg=NTLM ws=WS-102
```

DC `4776` ni yozadi (akkaunt, manba workstation, natija), nishon server esa `4624` yoki `4625` ni, `AuthenticationPackageName` NTLM bilan. Relay shubhasida himoyachi shu yerdan boshlaydi: `4624` dagi `IpAddress` shu `WorkstationName` ning odatdagi manziliga mos keladimi. Mos kelmaslik belgi, isbot emas (NAT, proxy, DHCP o'zgarishi ham sabab bo'ladi).

### Mashq: relay'ga ochiq sozlamalar

Server konfiguratsiyalaridan tuzatilishi kerak bo'lgan bandlar ro'yxatini tuzing. DC muammolari birinchi turadi.

```pt run
type S = { host: string; dc?: boolean; smbSigningRequired: boolean; ldapSigningRequired?: boolean; ldapChannelBinding?: boolean };

function gaps(servers: S[]): string[] {
  // TODO: LDAP tekshiruvlari va tartib yo'q
  return servers.filter((s) => !s.smbSigningRequired).map((s) => `${s.host}:smb:medium`);
}

console.log(gaps([{ host: "fs01", smbSigningRequired: false }]));
```

```pt test
const set = [
  { host: "ws-1", smbSigningRequired: false },
  { host: "dc1", dc: true, smbSigningRequired: true, ldapSigningRequired: false, ldapChannelBinding: false },
  { host: "app", smbSigningRequired: true },
];
check("DC birinchi va alifbo tartibida", () => gaps(set).join() === "dc1:ldap:high,dc1:ldaps:high,ws-1:smb:medium");
check("yaxshi server ro'yxatda yo'q", () => gaps([{ host: "app", smbSigningRequired: true }]).length === 0);
check("yo'q LDAP maydoni kamchilik emas", () => gaps([{ host: "x", smbSigningRequired: false }]).join() === "x:smb:medium");
check("DC'da SMB ham high", () => gaps([{ host: "dc2", dc: true, smbSigningRequired: false }]).join() === "dc2:smb:high");
check("lab serverlari bo'yicha son", () => gaps(pt.lab().ad.servers().map((s: any) => ({ ...s, dc: s.host.startsWith("dc") }))).length === 6);
```

### Tuzatishdan keyin o'lchash

Retest uchta savolga javob beradi. Birinchi: sozlama nishonda amalda qo'llanganmi (GPO ekranidan emas, serverning o'zidan o'qilgan qiymat)? Ikkinchi: eski usulda ulanishga urinish rad etiladimi? Uchinchi: biror biznes jarayoni sindimi, ya'ni rad etilgan bind va kirishlar soni (`2888`, muvaffaqiyatsiz `4624` juftliklari) keskin oshdimi? Uchalasi yozilmagan tuzatish "yopildi" deb belgilanmaydi. Istisno qoldirilsa (masalan bitta eski qurilma), uning egasi, muddati va o'rnini bosuvchi nazorat (alohida tarmoq segmenti, cheklangan akkaunt) yoziladi.

### Kerberos'ga o'tishni rejalashtirish

NTLM'ni kamaytirish rejasi ro'yxat bilan boshlanadi: `4776` va `8004` yozuvlaridan akkaunt, manba workstation va nishon server juftliklari yig'iladi, keyin har juftlik sababiga qarab guruhlanadi. Bir hafta yetmaydi: oylik hisobot yoki choraklik integratsiya faqat vaqti kelganda ko'rinadi. Shuning uchun yig'ish oynasi biznes sikllarini qamrab olishi kerak. Ro'yxatdagi har qatorga egasi va muddat beriladi, egasiz qator abadiy istisnoga aylanadi.

## Qachon qo'llamaslik kerak

**Production'da relay "isbotlamang".** Trafikni ushlash va uzatish uzilish beradi va boshqa odamlarning sessiyasiga tegadi. Konfiguratsiya va hodisa dalili auditor uchun yetarli; zarur bo'lsa, ajratilgan test serverida egasi bilan kelishib tekshiriladi.

**Talabni darhol yoqmang.** Signing va CBT'ni majburiy qilishdan oldin audit rejimida kimlar sinishini o'lchang: eski NAS, skaner-printerlar, Java yoki Linux LDAP klientlari. Aks holda tuzatish xavfsizlik emas, ish to'xtashi bo'ladi.

**Faqat parol siyosatiga tayanmang.** Uzun parol oflayn taxminni qiyinlashtiradi, relay'ga ta'sir qilmaydi.

**Model soddalashtirilgan.** Laboratoriya "relayable" qarorini faqat serverning bitta sozlamasidan chiqaradi; real xavf mijozni autentifikatsiyaga majburlash imkoniyati, tarmoq joylashuvi va MIC kabi protokol himoyalariga ham bog'liq.

## Himoyachi nuqtai nazaridan

Ketma-ketlik: NTLM audit'ini yoqish va ishlatuvchilar ro'yxatini yig'ish; SMB va LDAP signing, CBT va EPA'ni avval eng muhim serverlarda (DC, fayl serveri, sertifikat va portal xizmatlari) majburiy qilish; imtiyozli akkauntlarni Protected Users guruhiga qo'shib NTLM'dan chiqarish (62-darsda); FQDN va SPN to'g'ri bo'lishini tekshirib Kerberos'ga o'tkazish. Hisobotda har server uchun sozlama, o'lchangan qiymat, kim NTLM ishlatayotgani va retest mezoni yoziladi.

## Xulosa

- NTLM challenge-response; server haqiqiyligi va aniq nishon bog'lanishi yo'q.
- Relay parolni ochmasdan sessiya ochadi: himoya signing, channel binding va EPA.
- DC'da LDAP va LDAPS talablari alohida tekshiriladi.
- `4776`, `4624` va LDAP'ning `2887`-`2889` hodisalari asosiy manba.
- NTLM deprecated; o'chirish o'lchov va bosqichli reja bilan.
- Keyingi dars obyekt ruxsatlari: kim kimni o'zgartira oladi.
