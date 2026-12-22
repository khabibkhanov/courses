---
n: 25
slug: keng-tarqalgan-xizmatlar
title: "Keng tarqalgan xizmatlar: SSH, SMB, RDP, SMTP, DNS va SNMP xavfsizlik nuqtai nazaridan"
summary: "Skan topgan xizmat topilma emas: har biri uchun savol boshqa. SSH autentifikatsiyasi va banner, SMB signing, RDP ekspozitsiyasi, SMTP ochiq relay va banner, DNS zona transferi (AXFR), SNMPv2c community va SNMPv3 USM. Laboratoriyada ichki va tashqi xizmatlar ro'yxatlanadi, domain controller'da cheklanmagan AXFR topiladi va defender loglari ko'riladi."
duration: 60
sources:
  - id: rfc-4253
    note: "4.2-bo'lim: SSH identifikatsiya satri autentifikatsiyadan oldin yuboriladi; 7.1: algoritmlar KEXINIT ro'yxatlarida kelishiladi"
  - id: ms-smb-signing
    note: "SMB signing nima himoya qilishi (o'zgartirish va relay), RequireSecuritySignature qiymati"
  - id: rfc-5321
    note: "3.1-bo'lim: salomlashish satrida dastur versiyasi ixtiyoriy, 3.5 va 7.3: VRFY va EXPN"
  - id: rfc-3414
    note: "USM: SNMPv3 da xabar o'zgartirilishi va masquerade'dan himoya, autentifikatsiya va maxfiylik protokollari"
  - id: rfc-5936
    note: "5-bo'lim: AXFR ni muayyan mijozlarga cheklash imkoniyati, IP ro'yxati va TSIG"
quiz:
  - q: "Skan ichki `10.20.10.10` da 445 portni ochiq ko'rsatdi. Bu hisobotga topilma sifatida yozilsinmi?"
    options:
      - "Ha, 445 porti ochiq chiqsa, har doim critical topilma yoziladi"
      - "O'zi emas: topilma uchun aniq kamchilik yoki ortiqcha ochiqlik kerak"
      - "Yo'q, ichki tarmoqdagi portlar hisobotda topilma bo'la olmaydi"
      - "Ha, chunki port ochiq bo'lsa, unga mos ishlaydigan exploit albatta mavjud"
    answer: 1
    explain: "Ochiq port ekspozitsiya faktidir. Topilma talab qilingan funksiyaga mos kelmaydigan yoki himoyasiz sozlamani dalil bilan ko'rsatadi. Lekin ortiqcha ochiqlik (masalan ofisning har kompyuteridan yetib borish) alohida segmentatsiya topilmasi bo'lishi mumkin."
  - q: "SSH banner'i `OpenSSH_8.9p1 Ubuntu-3ubuntu0.10`. Autentifikatsiyasiz nima deyish mumkin?"
    options:
      - "Server albatta zaif, chunki 8.9p1 upstream'da eskirgan versiya hisoblanadi"
      - "Server xavfsiz, chunki Ubuntu barcha tuzatishlarni o'zi avtomatik qo'llaydi"
      - "Banner dalil emas, shuning uchun undagi ma'lumot hisobotga umuman yozilmaydi"
      - "Paket haqida ishora bor; zaiflik advisory bilan tasdiqlanadi"
    answer: 3
    explain: "RFC 4253 bo'yicha identifikatsiya satri kalit almashishdan oldin yuboriladi, shuning uchun uni har kim o'qiydi. Distributivlar tuzatishni backport qiladi (1-dars), shuning uchun versiya raqami yetarli emas."
  - q: "SNMP v2c community `public` bilan javob beradi. Eng to'g'ri tavsiya?"
    options:
      - "Community nomini taxmin qilish qiyinroq `public2` ga o'zgartirish"
      - "SNMPv3 USM'ga o'tish va kirishni faqat monitoring serveriga cheklash"
      - "Xizmatni 161 o'rniga kamroq skanerlanadigan 1161 portiga ko'chirish"
      - "Hech narsa: `public` odatda faqat o'qishga ruxsat beradi, xavf yo'q"
    answer: 1
    explain: "v2c community ochiq matnda ketadi va parol vazifasini yomon bajaradi. USM xabar yaxlitligi va shifrlashni beradi (RFC 3414). Port ko'chirish yoki nom o'zgartirish asosiy kamchilikni qoldiradi. O'qish ham tarmoq va tizim haqida ko'p ma'lumot beradi."
  - q: "Domain controller zona transferini istalgan mijozga beradi. Nega bu topilma?"
    options:
      - "DNS umuman TCP ishlatmasligi kerak, AXFR esa TCP orqali boradi"
      - "AXFR butun zona xaritasini beradi, faqat ikkilamchi serverlarga kerak"
      - "AXFR so'ragan mijoz zonadagi yozuvlarni o'zgartirib yoki o'chira oladi"
      - "Topilma emas: ichki tarmoqdagi qurilmalarga zona ochiq bo'lishi xavfsiz"
    answer: 1
    explain: "RFC 5936 AXFR ni muayyan mijozlarga cheklash imkonini beradi (IP ro'yxati, TSIG). Ichki tarmoqdagi har qanday qurilma to'liq xaritani olishi razvedkani yengillashtiradi."
  - q: "RDP (3389) internetdan ochiq topilsa birinchi tavsiya qaysi?"
    options:
      - "Portni 3389 dan kamroq tekshiriladigan portga almashtirish"
      - "Parolni uzunroq va murakkabroq qilib, RDP'ni internetda ochiq qoldirish"
      - "Internetdan yopib, VPN yoki shlyuz orqali MFA bilan kirish"
      - "Kirish urinishlari uchun log yozishni yoqib, portni ochiq qoldirish"
    answer: 2
    explain: "Boshqaruv xizmati internetga ochiq bo'lishi uchun sabab deyarli yo'q. Port almashtirish skan bilan topiladi, parol uzunligi va log asosiy ekspozitsiyani o'zgartirmaydi."
  - q: "SMB signing talab qilinmasa asosiy xavf nima?"
    options:
      - "Xabarni o'zgartirish yoki relay qilish mumkin"
      - "Fayllar siqilmay, tarmoqqa ortiqcha yuk tushadi"
      - "Domendagi Kerberos autentifikatsiyasi ishlamaydi"
      - "Akkaunt parollarining muddati tugamay qoladi"
    answer: 0
    explain: "Signing har xabarga sessiya kaliti bilan imzo qo'yadi, Microsoft hujjati buni o'zgartirish va relay'ga qarshi himoya deb ta'riflaydi. Siqish, Kerberos va parol muddati bunga aloqasi yo'q."
task:
  title: "Xizmat kuzatuvini topilmaga aylantirish"
  prompt: |
    `review(obs)` funksiyasini yozing. `obs`: `{ service, exposed, version?, signingRequired?, axfrOpen?, community? }`. Natija tavsiya kodlari, alifbo tartibida:

    - `close-exposure`: `service` `rdp`, `smb` yoki `snmp` va `exposed` true
    - `require-signing`: `service` `smb` va `signingRequired` false
    - `restrict-axfr`: `service` `dns` va `axfrOpen` true
    - `snmpv3`: `service` `snmp` va `community` berilgan
    - `verify-version`: `version` berilgan

    Qiymat berilmagan bo'lsa (masalan `signingRequired` noma'lum) tegishli kod qo'shilmaydi.
  lang: ts
  starter: |
    type Obs = { service: string; exposed: boolean; version?: string; signingRequired?: boolean; axfrOpen?: boolean; community?: string };

    function review(o: Obs): string[] {
      // TODO: faqat bitta qoida yozilgan
      const out: string[] = [];
      if (o.exposed) out.push("close-exposure");
      return out.sort();
    }

    console.log(review({ service: "snmp", exposed: false, community: "public" }));
  solution: |
    type Obs = { service: string; exposed: boolean; version?: string; signingRequired?: boolean; axfrOpen?: boolean; community?: string };

    function review(o: Obs): string[] {
      const out: string[] = [];
      if (o.exposed && ["rdp", "smb", "snmp"].includes(o.service)) out.push("close-exposure");
      if (o.service === "smb" && o.signingRequired === false) out.push("require-signing");
      if (o.service === "dns" && o.axfrOpen) out.push("restrict-axfr");
      if (o.service === "snmp" && o.community !== undefined) out.push("snmpv3");
      if (o.version) out.push("verify-version");
      return out.sort();
    }

    console.log(review({ service: "snmp", exposed: false, community: "public" }));
  solutionNotes: |
    - `signingRequired === false` bilan `!signingRequired` farqli: noma'lum (`undefined`) holat topilma emas, tekshirish kerak bo'lgan savol.
    - `exposed` hamma xizmat uchun topilma emas: HTTPS va SMTP ochiq bo'lishi mumkin.
    - Kod bitta emas, bir nechta tavsiya qaytishi mumkin.
  checklist:
    - "https internetda bo'lsa close-exposure qo'shilmaydi"
    - "signing noma'lum bo'lsa require-signing yo'q"
    - "dns faqat axfrOpen true bo'lsa"
    - "natija alifbo tartibida"
---

## Muammo

Skan tugadi: 22, 25, 53, 161, 445, 3389. Junior mutaxassis jadvalni hisobotga ko'chiradi va "critical: ochiq portlar" deb yozadi. Mijozning administratori javob beradi: domain controller'da 445 va 53 bo'lishi shart. Hisobotga ishonch yo'qoladi.

Teskari xato ham bor: port "kutilgan" deb o'tkazib yuboriladi, ichida esa zona transferi hammaga ochiq yoki SNMP `public` community bilan butun tarmoq tavsifini berib turibdi. Har keng tarqalgan xizmat uchun savol alohida: bu xizmat shu yerda nima uchun turibdi, kim yeta oladi, autentifikatsiya va xabar himoyasi qanday, versiya holati nima va u loglarda qanday ko'rinadi.

## Asosiy g'oya

Xizmatni baholashning umumiy tartibi:

1. **Zarurat.** Xizmat kerakmi va shu segmentda kerakmi.
2. **Yetib borish.** Internetdan, ofisdan, DMZ'dan yoki faqat boshqaruv tarmog'idan.
3. **Autentifikatsiya.** Kim ulana oladi, anonim yoki default kirish bormi, MFA bormi.
4. **Xabar himoyasi.** Shifrlash va imzo talab qilinadimi.
5. **Versiya va sozlama.** Advisory bilan solishtirish (22 va 28-darslar).
6. **Iz.** Qaysi log ulanishni yozadi.

Ochiq port uchun dalil skan natijasi, kamchilik uchun dalil esa sozlama yoki xizmat javobi. Ikkalasini aralashtirmang.

### SSH

RFC 4253 ga ko'ra har tomon ulanishda `SSH-2.0-...` ko'rinishidagi identifikatsiya satrini yuboradi, so'ng algoritmlar `SSH_MSG_KEXINIT` ro'yxatlarida kelishiladi. Ikkalasi ham foydalanuvchi autentifikatsiyasidan oldin bo'ladi, shuning uchun dastur versiyasi va qo'llanadigan algoritmlar har kimga ko'rinadi. Tekshiriladi: parol bilan kirish yoqilganmi, root to'g'ridan-to'g'ri kirishi mumkinmi, eski algoritmlar bormi, kim yeta oladi. Sozlash Linux kursining 88-darsida.

### SMB

Windows fayl almashish protokoli (445). SMB signing har xabarni sessiya kaliti bilan imzolaydi: xabar yo'lda o'zgartirilsa imzo mos kelmaydi. Microsoft hujjati buni o'zgartirish va relay'dan himoya deb tushuntiradi. Server tomonda `RequireSecuritySignature` qiymati imzoni majburiy qiladi. SMB2 va keyingisida `EnableSecuritySignature` e'tiborga olinmaydi. Relay tushunchasi 7-modulda.

### RDP

Masofaviy ish stoli (3389). Internetga ochiq bo'lishi parol urinishlari va zaiflik skanlari uchun doimiy nishon. Ichki tarmoqda ham kimga ochiqligi muhim: administrator kompyuterlari va serverlarga faqat boshqaruv segmentidan yetilishi maqbul.

### SMTP

Pochta protokoli (RFC 5321). Uch savol: server begona domendan begona domenga xat uzatadimi (open relay), salomlashish satrida versiya e'lon qilinadimi (RFC 5321 3.1-bo'limida bu ixtiyoriy), `VRFY` va `EXPN` mavjud hisoblarni oshkor qiladimi (RFC 5321 7.3 bu xavfni muhokama qiladi). Open relay'ni tekshirishda haqiqiy xat begona qabul qiluvchiga yuborilmaydi: mijoz bilan nazorat ostidagi pochta qutisi kelishiladi.

### DNS

53-port UDP va TCP. Autoritativ server zona transferini (`AXFR`, RFC 5936) faqat ikkilamchi serverlarga berishi kerak. Standart shunday cheklash imkonini nazarda tutadi: IP manzil ro'yxati yoki `TSIG` imzosi. Cheklanmagan transfer zonadagi barcha nomlarni bir so'rovda beradi (10-darsda razvedka tomoni).

### SNMP

Tarmoq qurilmalarini kuzatish protokoli (161/UDP). `v1` va `v2c` da kirish "community string" bilan boshqariladi va u ochiq matnda uzatiladi; `public` eng ko'p uchraydigan default. SNMPv3 ning User-based Security Model (USM, RFC 3414) xabar o'zgartirilishi va o'zini boshqa deb ko'rsatishdan himoya, ixtiyoriy shifrlash beradi. Xavfsizlik darajalari `noAuthNoPriv`, `authNoPriv`, `authPriv`: ishlab chiqarishda `authPriv` maqsad.

## Chuqurroq: ekspozitsiya matritsasi

| Xizmat | Internetdan odatiy holat | Ichkarida tekshiriladigan narsa | Tipik tavsiya |
|---|---|---|---|
| SSH | yopiq yoki allowlist | parol kirishi, root, algoritmlar | kalit va MFA, boshqaruv segmenti |
| SMB | hech qachon | signing, ulashuv huquqlari, eski dialekt | signing majburiy, segmentatsiya |
| RDP | hech qachon | kim yeta oladi, MFA | VPN yoki shlyuz, MFA |
| SMTP | pochta serverida ochiq | relay, TLS, VRFY | relay yopiq, TLS |
| DNS | autoritativ serverda ochiq | AXFR, rekursiya kimga | transferni cheklash |
| SNMP | hech qachon | versiya, community, ruxsat ro'yxati | SNMPv3 `authPriv`, manba cheklovi |

"Internetda bo'lmasligi kerak" tavsiyasi port ro'yxatidan emas, funksiyadan kelib chiqadi. Pochta serverining 25-porti ochiq bo'lishi normal, domain controller'ning 389-porti esa yo'q.

### Topilmani qanday yozish

Bir xil kuzatuv kontekstga qarab turli og'irlik oladi. `445` portini olaylik. Domain controller'da ofis segmentidan ochiq bo'lishi funksiya talabi. Buxgalteriya kompyuterida boshqa ish stollaridan ochiq bo'lishi lateral movement uchun yo'l va segmentatsiya topilmasi. Internetdan ochiq bo'lishi esa darhol yopiladigan holat. Uchala holatda port va xizmat bir xil, farq manba va vazifada.

Har topilmada uch narsani ajrating. **Kuzatuv**: vaqt, manba, nishon, port va javob. **Xulosa**: nega bu kamchilik, qaysi talabga zid. **Cheklov**: nima tekshirilmagan. Uchinchisi ko'pincha tushib qoladi. Masalan "SMB ochiq, signing holati tekshirilmadi" degan yozuv mijozga halol ma'lumot beradi, "SMB xavfsiz emas" degan yozuv esa dalilsiz da'vo.

Tavsiyada ham bitta xizmat uchun bir nechta qatlam bo'ladi: tarmoqdan yetib borishni toraytirish, autentifikatsiyani kuchaytirish, xabar himoyasini majburiy qilish va log yozishni yoqish. Ularni narxi va ta'siri bo'yicha tartiblang: firewall qoidasi bir soatlik ish, protokol versiyasini almashtirish esa eski mijozlar ro'yxatini talab qiladi.

### Eski va ochiq matnli protokollar

Ro'yxatda `21` (FTP), `23` (Telnet), `110` va `143` (shifrsiz POP3, IMAP) uchrasa, asosiy savol parol va ma'lumot ochiq matnda ketadimi. Pochtada TLS majburiy qilinsa (`STARTTLS` yoki darhol TLS'li `993`, `995`), port ochiqligining o'zi muammo bo'lmaydi. Telnet o'rniga SSH, FTP o'rniga SFTP tavsiya qilinadi. Bunday tavsiyani berishdan oldin qurilma egasi bilan gaplashing: eski telemetriya yoki printer faqat shu protokolni bilishi mumkin, u holda segmentatsiya va manba cheklovi vaqtinchalik chora bo'ladi.

## Misol: laboratoriyada xizmatlarni baholash

> **Ta'lim maqsadida.** Xizmatlarni port skani, versiya aniqlash va zona transferi so'rovi bilan baholash faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda uni faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

### Ichkaridan: Windows serverlari va monitoring

```pt run
const lab = pt.lab();
const corp = lab.net.from("corp");
const win = corp.scan(["dc01", "fs01", "ws-103"], { ports: [22, 445, 3389] });
pt.table(win.rows.filter((r) => r.state === "open").map((r) => ({ host: r.host.split(".")[0], port: r.port, xizmat: r.service })));
const snmp = corp.scan("mon01", { type: "udp", ports: [161, 123], versions: true });
for (const r of snmp.rows) console.log(r.port + "/udp", r.state, r.product ?? "", r.version ?? "");
```

```text
 host   | port | xizmat
--------+------+---------------
 dc01   | 445  | microsoft-ds
 dc01   | 3389 | ms-wbt-server
 fs01   | 445  | microsoft-ds
 fs01   | 3389 | ms-wbt-server
 ws-103 | 445  | microsoft-ds
 ws-103 | 3389 | ms-wbt-server
123/udp closed  
161/udp open net-snmp 5.9.4
```

Administrator ish stoli `ws-103` da RDP ofis segmentidan ochiq: kim unga yetishi kerakligi alohida savol. `mon01` da SNMP javob berdi (laboratoriya modeli `public` community bilan javob beradi deb hisoblaydi), `123/udp` esa ICMP "port unreachable" qaytargani uchun `closed`.

### Tashqaridan: pochta, DNS va unutilgan panel

```pt run
const lab = pt.lab();
const s = lab.net.scan(["mail.avtopark.test", "ns1.avtopark.test", "dev-panel.avtopark.test"], { ports: [22, 25, 53, 587], versions: true });
pt.table(s.rows.filter((r) => r.state === "open").map((r) => ({ host: r.host.split(".")[0], port: r.port, mahsulot: r.product, versiya: r.version ?? "-" })));
console.log(lab.net.findings().map((f) => f.severity + " " + f.id).join(", "));
```

```text
 host      | port | mahsulot | versiya
-----------+------+----------+---------
 mail      | 25   | Postfix  | -
 mail      | 587  | Postfix  | -
 ns1       | 53   | ISC BIND | 9.18.28
 dev-panel | 22   | OpenSSH  | 8.9p1
medium NET-EXPOSED-dev-panel-tcp-22
```

`mail` ning 25 va 587-portlari kutilgan. Bu natija open relay yo'qligini isbotlamaydi: model relay sinovini o'tkazmaydi. `dev-panel` da internetdan ochiq SSH topilma sifatida yozildi.

### Zona transferi: rad etilgan va ochiq

```pt run
const lab = pt.lab();
const ext = lab.dns.axfr("ns1.avtopark.test", "avtopark.test");
const int = lab.dns.axfr("dc01.corp.avtopark.test", "corp.avtopark.test");
console.log("ns1:", ext.rcode, ext.records.length);
console.log("dc01:", int.rcode, int.records.length);
for (const r of int.records.filter((r) => r.type === "SRV").slice(0, 3)) console.log(" ", r.name, "->", r.data);
for (const e of lab.eng.events({ source: "dns" })) console.log(e.kind, e.host, "manba", e.src, e.data.rcode, e.data.records);
```

```text
ns1: REFUSED 0
dc01: NOERROR 11
  _ldap._tcp.corp.avtopark.test -> 0 100 389 dc01.corp.avtopark.test
  _kerberos._tcp.corp.avtopark.test -> 0 100 88 dc01.corp.avtopark.test
  _kpasswd._tcp.corp.avtopark.test -> 0 100 464 dc01.corp.avtopark.test
axfr ns1.avtopark.test manba 203.0.113.66 REFUSED 0
axfr dc01.corp.avtopark.test manba 10.20.10.200 NOERROR 11
```

Tashqi `ns1` transferni `REFUSED` bilan rad etdi. Ichki `dc01` esa barcha yozuvlarni berdi: SRV yozuvlari Kerberos va LDAP xizmatlari qayerdaligini ochadi. Bu `dc01` uchun topilma: transferni ikkilamchi serverlarga cheklash kerak. Himoyachi loglarida ikkala urinish ham bor, rad etilgani bilan.

### Mashq: kuzatuvdan tavsiyaga

```pt run
type Obs = { service: string; exposed: boolean; version?: string; signingRequired?: boolean; axfrOpen?: boolean; community?: string };

function review(o: Obs): string[] {
  // TODO: faqat bitta qoida yozilgan
  const out: string[] = [];
  if (o.exposed) out.push("close-exposure");
  return out.sort();
}

console.log(review({ service: "snmp", exposed: false, community: "public" }));
```

```pt test
check("public community uchun snmpv3", () => review({ service: "snmp", exposed: false, community: "public" }).join() === "snmpv3");
check("ochiq RDP yopilsin", () => review({ service: "rdp", exposed: true }).join() === "close-exposure");
check("internetdagi https topilma emas", () => review({ service: "https", exposed: true }).length === 0);
check("signing noma'lum bo'lsa tavsiya yo'q", () => review({ service: "smb", exposed: false }).length === 0);
check("smb: ochiq va imzosiz", () => review({ service: "smb", exposed: true, signingRequired: false, version: "x" }).join() === "close-exposure,require-signing,verify-version");
check("ochiq AXFR", () => review({ service: "dns", exposed: true, axfrOpen: true }).join() === "restrict-axfr");
```

## Qachon qo'llamaslik kerak

**Parol urinishlari.** Bu darsdagi baholash autentifikatsiyani sinamaydi. Login urinishlari RoE'da alohida ruxsat va lockout hisobini talab qiladi (6-modul).

**Ochiq relay va SNMP yozish sinovlari.** Haqiqiy xat yuborish yoki qurilma sozlamasini o'zgartirishga urinish tizim holatini o'zgartiradi. Sozlamani ko'rib chiqish (konfiguratsiya auditi) xavfsizroq va aniqroq.

**Mo'rt qurilmalar.** Eski printer, telemetriya qurilmasi yoki switch SNMP so'rovlar to'lqinidan osilib qolishi mumkin.

**Port ro'yxatidan xulosa.** `445` ochiq degani SMB zaif degani emas. Model ham, real skaner ham signing holatini port holatidan ko'rsata olmaydi: alohida tekshiruv kerak.

## Himoyachi nuqtai nazaridan

Har xizmat uchun egasi va zaruratini yozib qo'ying, qolganini o'chiring. Aniqlash: SSH va RDP uchun autentifikatsiya loglari va manba manzili bo'yicha anomaliya, DNS uchun `AXFR` so'rovlarini kim yuborayotgani, SNMP uchun monitoring serveridan boshqa manbalar. Tuzatish tartibi: avval internet ekspozitsiyasi, keyin autentifikatsiyasiz kirish, keyin xabar himoyasi.

Tizim egasining tekshiruvlari (o'z serverida):

```bash
sshd -T | grep -Ei "permitrootlogin|passwordauthentication"
```

Windows serverida (PowerShell):

```text
Get-SmbServerConfiguration | Select-Object RequireSecuritySignature
```

Hisobotga: xizmat, host, port, kim yeta oladi, dalil, tavsiya va qanday retest qilinadi.

## Xulosa

- Ochiq port fakt, topilma esa ortiqcha yetib borish yoki himoyasiz sozlama.
- SSH banner'i autentifikatsiyasiz ko'rinadi; versiya paket va advisory bilan tasdiqlanadi.
- SMB signing xabarni o'zgartirish va relay'dan himoya qiladi.
- AXFR faqat ikkilamchi serverlarga, SNMP faqat `v3` va cheklangan manbadan.
- Boshqaruv xizmatlari internetga ochiq turmaydi.
