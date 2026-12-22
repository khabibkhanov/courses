---
n: 22
slug: versiya-aniqlash
title: "Xizmat va versiya aniqlash: banner, probe va ishonch darajasi"
summary: "Port raqami xizmat haqida faqat taxmin beradi. Banner, protokol probe'i va TLS orqali mahsulot va versiya aniqlanadi, har natijaning ishonch darajasi esa har xil. SSH identification string (RFC 4253), HTTP `Server` header'i, backport va yashirilgan banner. Laboratoriyada taxmin va aniqlangan natija solishtiriladi, ilova logidagi iz ko'rsatiladi."
duration: 55
sources:
  - id: nmap-version
    note: "Service and Version Detection: nmap-services taxmini va uning chegarasi, probe'lar, versiya va CPE chiqishi"
  - id: nmap-services
    note: "Port raqami va xizmat nomi jadvali: nom taxmin, o'lchov emas"
  - id: rfc-4253
    note: "4.2 Protocol Version Exchange: SSH identification string formati, comments maydoni, 255 belgi chegarasi"
quiz:
  - q: "Skan `3000/tcp open ppp` ko'rsatdi (versiya aniqlashsiz). Bu nimani bildiradi?"
    options:
      - "Serverda PPP tunnel xizmati shu portda ishlayapti"
      - "`ppp` faqat port raqamiga mos jadvaldagi nom, xolos"
      - "Port yopiq, `ppp` esa oxirgi ishlagan xizmat izi"
      - "Skaner xato qilgan, qatorni o'chirish kerak"
    answer: 1
    explain: "Jadval nomi taxmin. Laboratoriyada shu portda Node.js (Fastify) ishlaydi. Port ochiqligi fakt, nomi esa emas."
  - q: "`SSH-2.0-OpenSSH_8.9p1 Ubuntu-3ubuntu0.10` satrida `Ubuntu-3ubuntu0.10` qismi nima uchun muhim?"
    options:
      - "Bu SSH protokolida kelishilayotgan versiya raqami"
      - "Bu server host kalitining qisqartirib yozilgan barmoq izi"
      - "Paket reviziyasi: backport'ni shundan tekshirish mumkin"
      - "Bu SSH xizmati ishlayotgan foydalanuvchi akkaunti nomi"
    answer: 2
    explain: "RFC 4253 bo'yicha `protoversion` 2.0, `softwareversion` `OpenSSH_8.9p1`, qolgani ixtiyoriy `comments`. Distributiv reviziyasi aynan shu izohda keladi."
  - q: "Web server `Server: nginx` deb javob berdi, versiyasiz. To'g'ri yondashuv?"
    options:
      - "Eng eski versiya deb olib, barcha nginx CVE'larini topilma qilish"
      - "Versiya yashirilgani uchun xizmatni xavfsiz deb belgilab qo'yish"
      - "Versiyasiz javob dalil emas, natijani \"nginx yo'q\" deb yozish"
      - "Versiya noma'lum deb yozib, egadan paket versiyasini so'rash"
    answer: 3
    explain: "Yashirilgan versiya na zaiflik, na xavfsizlik isboti. Ruxsatli ishda aniq versiya egadan yoki konfiguratsiya auditidan olinadi."
  - q: "Banner asosida \"zaif versiya\" chiqdi. Hisobotga qo'shishdan oldin nima qilinadi?"
    options:
      - "Paket va backport tekshirilib, topilma tasdiqlanadi yoki shunday belgilanadi"
      - "Banner yetarli dalil, topilma darhol `critical` darajada yoziladi"
      - "Ishlaydigan exploit topilib, productionda sinab, ta'siri ko'rsatiladi"
      - "Banner'ni o'zgartirish mumkin bo'lgani uchun topilma tashlab yuboriladi"
    answer: 0
    explain: "Banner dalil, lekin yakuniy emas. Tasdiqlash ta'sirsiz usulda: paket versiyasi, vendor e'loni, konfiguratsiya sharti (32 va 35-darslar)."
  - q: "Versiya aniqlash port skandan nimasi bilan farq qiladi (himoyachi uchun)?"
    options:
      - "Farqi yo'q: ikkalasi ham faqat `SYN` yuborib, javobni o'qiydi"
      - "Ilovaga to'liq ulanadi, shuning uchun ilova logida ko'proq iz qoladi"
      - "U passiv: port skanda yig'ilgan javoblarni qayta tahlil qiladi, xolos"
      - "U xizmatga tegmaydi: versiyani DNS so'rovlari orqali aniqlaydi"
    answer: 1
    explain: "Banner o'qish va probe yuborish tugallangan ulanishni talab qiladi. Web, SSH va pochta loglarida bu so'rovlar ko'rinadi."
  - q: "Ishonch darajasi nima uchun yozib qo'yiladi?"
    options:
      - "Skaner ishonchli portlarni keyingi safar tezroq tekshirishi uchun"
      - "Zaiflik jiddiyligini CVSS bahosi o'rnida ko'rsatish uchun"
      - "Jadval taxminini o'qilgan versiya bilan aralashtirmaslik uchun"
      - "UDP portdagi javobsizlikni hisobotda alohida ajratish uchun"
    answer: 2
    explain: "Turli dalil turli kuchda. Ishonch zaiflik jiddiyligi emas, aniqlash sifati."
task:
  title: "SSH banner'ini dalilga aylantirish"
  prompt: |
    `parseSsh(banner)` funksiyasini yozing. RFC 4253 formati: `SSH-protoversion-softwareversion SP comments`, `comments` ixtiyoriy.

    Qaytaring: `{ proto, software, comments, next }`.

    - `comments` yo'q bo'lsa bo'sh satr;
    - `next`: `comments` bo'sh bo'lmasa `"paket reviziyasini tekshiring"`, bo'sh bo'lsa `"versiyani egadan so'rang"`;
    - `SSH-` bilan boshlanmaydigan satr uchun `null`.

    Oxiridagi CR LF hisobga olinmaydi. Starter butun satrni `software` deb oladi.
  lang: ts
  starter: |
    function parseSsh(banner: string) {
      // TODO: protoversion, softwareversion va comments'ni ajrating
      return { proto: "2.0", software: banner, comments: "", next: "versiyani egadan so'rang" };
    }

    const lab = pt.lab();
    const [row] = lab.net.scan("dev-panel.avtopark.test", { ports: [22], versions: true }).rows;
    console.log(JSON.stringify(parseSsh(row.banner!)));
  solution: |
    function parseSsh(banner: string) {
      const m = /^SSH-([^-\s]+)-(\S+)(?: (.*))?$/.exec(banner.replace(/\r?\n$/, ""));
      if (!m) return null;
      const comments = m[3] ?? "";
      return {
        proto: m[1],
        software: m[2],
        comments,
        next: comments ? "paket reviziyasini tekshiring" : "versiyani egadan so'rang",
      };
    }

    const lab = pt.lab();
    const [row] = lab.net.scan("dev-panel.avtopark.test", { ports: [22], versions: true }).rows;
    console.log(JSON.stringify(parseSsh(row.banner!)));
  solutionNotes: |
    - Birinchi bo'shliqqacha `softwareversion`, undan keyingisi to'liq `comments`.
    - CR LF avval olib tashlanadi, aks holda u maydonga kirib qoladi.
    - Format mos kelmasa `null`: noma'lum javobni majburan talqin qilmaslik kerak.
    - `next` zaiflik hukmi emas, keyingi tekshiruv qadami.
  checklist:
    - "uch qism to'g'ri ajratiladi"
    - "comments ixtiyoriy"
    - "SSH bo'lmagan satr null"
    - "CR LF natijaga kirmaydi"
---

## Muammo

Skan Avtopark tashqi aktivlarida beshta ochiq port topdi. Mijoz hisobotdan port raqamlarini emas, "u yerda nima ishlayapti va u xavflimi" degan javobni kutadi. Port raqamiga qarab javob berish xavfli: 3000 port jadvalda bir nom bilan yozilgan, aslida u yerda Node.js API turibdi. Boshqa xato teskari tomonda: skaner banner'dan "OpenSSH 8.9p1" ni o'qib, uni zaif deb hisobotga yozadi, server esa distributiv tomonidan allaqachon tuzatilgan (1-darsdagi `dev-panel` holati).

Ochiq port (18-21 darslar) faqat eshik borligini aytadi. Bu darsda eshik ortida nima turgani qanday aniqlanadi, natijaga qanchalik ishonish mumkin va bu jarayon himoyachiga qanday ko'rinadi.

## Asosiy g'oya

### Uch daraja dalil

1. **Port raqami.** Nmap Reference Guide `nmap-services` bazasidagi 2200 atrofida xizmat nomi port bo'yicha taxmin berishini va odatda to'g'ri chiqsa ham, bunga xavfsizlik qarorini bog'lamaslikni aytadi: xizmatlar g'alati portlarda ishlashi mumkin.
2. **Banner.** Ko'p xizmatlar (SSH, SMTP, FTP, POP3, IMAP) ulanish ochilishi bilan o'zini tanishtiradi. Skaner hech narsa yubormasdan bir necha soniya tinglaydi (Nmap buni NULL probe deb ataydi).
3. **Probe va javob.** Jim xizmatlarga (HTTP, ko'p binar protokollar) protokolga mos so'rov yuboriladi va javob imzolar bazasi bilan solishtiriladi. TLS bo'lsa, avval TLS o'rnatilib, ichidagi protokol so'raladi (24-dars).

Natijada protokol, mahsulot, versiya va ba'zan OS oilasi hamda CPE identifikatori olinadi (CPE 29-darsda).

### SSH misoli

RFC 4253 ulanish o'rnatilgach ikkala tomon identifikatsiya satri yuborishini talab qiladi:

```text
SSH-protoversion-softwareversion SP comments CR LF
```

`protoversion` 2.0 bo'lishi shart, `comments` ixtiyoriy, satr CR LF bilan birga 255 belgidan oshmaydi. Laboratoriyadagi `SSH-2.0-OpenSSH_8.9p1 Ubuntu-3ubuntu0.10` da dasturiy versiya `OpenSSH_8.9p1`, izoh esa distributiv paket reviziyasi. Bu satr autentifikatsiyadan oldin keladi, ya'ni uni portga yetgan har kim ko'radi.

### HTTP va boshqalar

HTTP server `Server` header'ida mahsulot va versiyani berishi mumkin (16-darsda fingerprint manbalari ko'rilgan). SMTP salomlashuvi mahsulot nomini berib, versiyani yashirishi mumkin. Redis, PostgreSQL kabi xizmatlar o'z protokoli orqali aniqlanadi.

## Chuqurroq: ishonch va xato manbalari

Kurs laboratoriyasi har qatorga 0-10 ishonch beradi. Bu modelning o'z shkalasi:

| Ishonch | Dalil | Hisobotdagi ifoda |
|---|---|---|
| 3 | faqat port jadvali | "taxmin" |
| 6 | protokol tanildi | "xizmat turi aniqlandi" |
| 8 | mahsulot nomi bor, versiya yo'q | "mahsulot aniqlandi, versiya noma'lum" |
| 10 | banner'da versiya | "banner bo'yicha versiya" |

Eng yuqori qiymat ham "paket shu versiyada" degani emas. Banner xizmat o'zi haqida aytgan gap.

**Nega banner yanglishtiradi.**

- **Backport.** Distributiv tuzatishni eski upstream raqamiga qo'shadi; raqam o'zgarmaydi, zaiflik yo'qoladi.
- **O'zgartirilgan banner.** Ma'mur versiyani yashiradi yoki boshqa matn qo'yadi.
- **Oraliq qurilma.** Reverse proxy yoki load balancer o'z `Server` header'ini beradi, orqadagi ilova ko'rinmaydi.
- **Bir portda bir nechta narsa.** Manbaga yoki SNI nomiga qarab turli backend javob beradi.

**Qayta tasdiqlash manbalari** (ta'sirsiz): paket menejeri ma'lumoti (egasi ruxsati bilan yoki autentifikatsiyali skan), vendor yoki distributiv xavfsizlik e'loni, konfiguratsiya fayli.

```bash
# server egasi: o'rnatilgan paket versiyasi va tuzatishlar tarixi (Debian, Ubuntu)
dpkg-query -W openssh-server
apt-get changelog openssh-server
```

**Versiya aniqlash ham ta'sir qiladi.** U portga ulanib ma'lumot yuboradi. Kutilmagan probe mo'rt xizmatni xatoga olib kelishi yoki printer qog'oz chiqarishi mumkin (ayrim portlar shu sabab skaner sozlamalarida istisno qilinadi). Shuning uchun u faqat ochiq portlarga va kelishilgan nishonga yuritiladi.

### Versiyadan zaiflikka: nega shoshilmaslik kerak

Aniqlangan mahsulot va versiya keyingi modulning kirish ma'lumoti: u CPE identifikatoriga aylantirilib, zaiflik bazasidagi diapazonlar bilan solishtiriladi (29 va 32-darslar). Zanjirning har bo'g'inida xato qo'shiladi: banner noto'g'ri bo'lishi mumkin, nom noto'g'ri CPE'ga bog'lanishi mumkin, distributiv paketi upstream diapazoniga to'g'ri kelmasligi mumkin. Shuning uchun natija uch xil so'z bilan yoziladi:

- **ko'rsatkich:** banner versiyasi zaif diapazonga tushadi;
- **tasdiqlangan:** paket yoki konfiguratsiya tekshiruvi zaiflik borligini ko'rsatdi;
- **rad etilgan:** tuzatish qo'llangani yoki shart bajarilmagani ko'rsatildi.

Rad etilganlar ham saqlanadi. Keyingi baholashda skaner xuddi shu banner'ni yana ko'radi va oldingi tekshiruv natijasi vaqtni tejaydi.

### Noma'lum javob

Ba'zan xizmat javob beradi, lekin hech bir imzoga mos kelmaydi. Bunday holatda taxmin qilinmaydi: port, birinchi javob baytlari va manba yoziladi, egasidan nima ishlayotgani so'raladi. Ichki tarmoqlarda bu ko'pincha kompaniyaning o'z dasturi: Avtopark'dagi GPS trekerlar protokoli kabi. Aynan shunday hujjatsiz xizmatlar e'tiborga loyiq, chunki ularni hech kim yangilash rejasiga kiritmagan bo'lishi mumkin. Noma'lum protokolga tasodifiy ma'lumot yuborib "ko'rib chiqish" production'da xavfli: xizmat to'xtashi mumkin.

## Misol: taxmin va dalil

> **Ta'lim maqsadida.** Xizmat va versiya aniqlash (banner va probe) faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda uni faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Avval oddiy skan (faqat port jadvali), keyin o'sha ochiq portlarga `lab.net.services`.

```pt run
const lab = pt.lab();
const raw = lab.net.scan(["www.avtopark.test", "mail.avtopark.test", "dev-panel.avtopark.test"], { ports: [25, 443, 22, 8443] });
const found = lab.net.services(raw);
pt.table(found.map((r: any) => {
  const before = raw.rows.find((x: any) => x.ip === r.ip && x.port === r.port)!;
  return {
    nishon: `${r.host.split(".")[0]}:${r.port}`, taxmin: before.service,
    mahsulot: r.product ?? "?", versiya: r.version ?? "?", ishonch: `${before.confidence} -> ${r.confidence}`,
  };
}));
```

```text
 nishon         | taxmin    | mahsulot   | versiya | ishonch
----------------+-----------+------------+---------+---------
 www:443        | https     | nginx      | 1.24.0  | 3 -> 10
 mail:25        | smtp      | Postfix    | ?       | 3 -> 8
 dev-panel:22   | ssh       | OpenSSH    | 8.9p1   | 3 -> 10
 dev-panel:8443 | https-alt | FleetPanel | 2.3.1   | 3 -> 10
```

To'rtala qatorda ishonch 3 dan boshlandi. `mail` dagi Postfix versiyasini aytmadi (ishonch 8): bu "versiya yo'q" emas, "noma'lum". `dev-panel` 8443 da jadval `https-alt` degan edi, aslida u FleetPanel admin paneli va internetdan ochiq turibdi. Bu versiya aniqlashsiz ko'rinmaydigan ma'lumot.

Ichki tarmoqda jadval nomi butunlay adashtiradi:

```pt run
const corp = pt.lab().net.from("corp");
const res = corp.scan(["app01", "mon01"], { ports: [3000, 9090], versions: true });
for (const r of res.rows.filter((x: any) => x.state === "open"))
  console.log(`${r.host!.split(".")[0]}:${r.port}  jadval: ${corp.scan(r.ip, { ports: [r.port] }).rows[0].service!.padEnd(11)} aniqlangan: ${r.product} ${r.version ?? "(versiya yo'q)"}`);
```

```text
app01:3000  jadval: ppp         aniqlangan: Node.js (Fastify) (versiya yo'q)
mon01:9090  jadval: zeus-admin  aniqlangan: Prometheus 3.1.0
```

`ppp` aslida Node.js API, `zeus-admin` aslida Prometheus. Jadval nomiga qarab "monitoring yo'q" deb xulosa qilingan bo'lardi.

### Himoyachi logidagi iz

```pt run
const lab = pt.lab();
lab.net.scan("dev-panel.avtopark.test", { ports: [22, 8443], versions: true });
pt.table(lab.eng.events({ kind: "app-connect" }).map((e: any) => ({
  log: e.source, port: e.data.dport, manba: e.src, izoh: e.data.note,
})));
```

```text
 log  | port | manba        | izoh
------+------+--------------+-----------------------------------------
 auth | 22   | 203.0.113.50 | versiya aniqlash so'rovi (banner/probe)
 web  | 8443 | 203.0.113.50 | versiya aniqlash so'rovi (banner/probe)
```

SYN skan ilova logiga tushmagan edi (19-dars), versiya aniqlash esa ikkala xizmatda yozuv qoldirdi. Real loglarda bu autentifikatsiyasiz uzilgan SSH sessiyasi va odatiy bo'lmagan `User-Agent` yoki yo'lli HTTP so'rov ko'rinishida bo'ladi.

### Mashq: banner'ni dalilga aylantirish

SSH satrini maydonlarga ajrating va keyingi qadamni belgilang. Starter butun satrni dasturiy versiya deb oladi.

```pt run
function parseSsh(banner: string) {
  // TODO: protoversion, softwareversion va comments'ni ajrating
  return { proto: "2.0", software: banner, comments: "", next: "versiyani egadan so'rang" };
}

const lab = pt.lab();
const [row] = lab.net.scan("dev-panel.avtopark.test", { ports: [22], versions: true }).rows;
console.log(JSON.stringify(parseSsh(row.banner!)));
```

```pt test
check("uch qism ajratiladi", () => {
  const r = parseSsh("SSH-2.0-OpenSSH_8.9p1 Ubuntu-3ubuntu0.10");
  return r?.proto === "2.0" && r.software === "OpenSSH_8.9p1" && r.comments === "Ubuntu-3ubuntu0.10";
});
check("izohli satrda paket tekshiriladi", () => parseSsh("SSH-2.0-OpenSSH_9.6p1 Ubuntu-3ubuntu13")?.next === "paket reviziyasini tekshiring");
check("izohsiz satr", () => {
  const r = parseSsh("SSH-2.0-OpenSSH_9.6\r\n");
  return r?.software === "OpenSSH_9.6" && r.comments === "" && r.next === "versiyani egadan so'rang";
});
check("SSH bo'lmagan javob null", () => parseSsh("220 mail.avtopark.test ESMTP Postfix") === null);
```

### Autentifikatsiyali tekshiruv bilan taqqoslash

Tashqaridan versiya aniqlash hujumchi ko'radigan manzarani beradi. Server ichidan (mijoz bergan o'qish huquqli akkaunt bilan) olingan paket ro'yxati esa haqiqatni beradi: aniq reviziya, o'rnatilgan modullar, ishlayotgan jarayonlar. Birinchisi "nima oshkor bo'lyapti", ikkinchisi "nima tuzatilishi kerak" savoliga javob beradi. Yaxshi baholash ikkalasidan foydalanadi: tashqi natija ustuvorlikni, ichki natija aniqlikni belgilaydi. Autentifikatsiyali skan uchun akkaunt, uning huquqlari va ishlatilgandan keyin o'chirilishi RoE'da yoziladi.

## Qachon qo'llamaslik kerak

**Banner'ning o'zini zaiflik topilmasi qilmang.** Tasdiqlanmagan versiya topilmasi mijoz vaqtini sarflaydi. "Banner bo'yicha, tasdiqlanmagan" deb belgilang.

**"Versiya yashirilgan, demak xavfsiz" demang.** Yashirish razvedkani biroz qiyinlashtiradi, zaiflikni tuzatmaydi.

**Mo'rt yoki noma'lum uskunaga barcha probe'larni yubormang.** Printer, sanoat kontrolleri, eski appliance uchun egasi bilan kelishing, probe to'plamini toraytiring.

**Versiya aniqlashni login urinishiga aylantirmang.** Banner o'qish va protokol salomlashuvi boshqa, parol yoki community sinash boshqa ruxsat talab qiladigan amal (47-54 darslar).

**Real mijoz tizimi banner'ini ochiq joyga qo'ymang.** Versiyalar ro'yxati hujumchi uchun tayyor xarita; hisobot maxfiy hujjat (8-dars).

## Himoyachi nuqtai nazaridan

Aniqlash signallari: qisqa vaqtda bir nechta xizmatga ulanib, autentifikatsiyasiz uzilgan sessiyalar; protokolga mos kelmaydigan baytlar haqidagi xato yozuvlari; web logda g'ayrioddiy yo'l va `User-Agent`. Bu yozuvlar firewall'dagi port urinishlari bilan bir manba va vaqt bo'yicha bog'lansa, razvedka ketma-ketligi ko'rinadi.

Mustahkamlash tartibi:

1. **Keraksiz xizmatni yopish.** Internetdan ochiq admin panelining asosiy tuzatishi banner yashirish emas, kirishni VPN yoki allowlist ortiga olish.
2. **Yangilash va paket inventari.** Qaysi versiya o'rnatilganini o'zingiz bilsangiz, tashqi taxminga hojat qolmaydi.
3. **Ortiqcha ma'lumotni kamaytirish.** `Server` header'i va salomlashuvdagi versiyani qisqartirish mumkin, lekin buni asosiy himoya deb hisobga olmang.

Hisobotga har xizmat uchun yoziladi: port, mahsulot, versiya, dalil (banner matni yoki probe javobi), ishonch, tasdiqlash holati. Keyingi 23-darsda bu faoliyatning tezligi va shovqini, ya'ni himoyachiga qanchalik ko'rinishi ko'riladi.

**Tashqi ko'rinishni ichki haqiqat bilan solishtirish.** Himoyachi jamoada ikki ro'yxat bor: paket inventari (nima o'rnatilgan) va tashqi skan (tashqaridan nima ko'rinadi). Ularni muntazam solishtirish uch xil farqni ochadi: o'rnatilgan, lekin ko'rinmasligi kerak bo'lgan xizmat ochiq turibdi; ko'ringan xizmat inventarda yo'q; banner versiyasi paket versiyasiga zid (proxy yoki o'zgartirilgan banner). Har farqning egasi va muddati belgilanadi, natija keyingi o'lchovda tekshiriladi.

## Xulosa

- Port raqami bo'yicha nom taxmin; xizmatni banner va probe aniqlaydi.
- SSH satri `SSH-protoversion-softwareversion comments` shaklida; izohda distributiv reviziyasi bo'lishi mumkin.
- Eng yuqori ishonch ham paket holatini isbotlamaydi: backport va proxy'ni hisobga oling.
- Versiya aniqlash to'liq ulanadi va ilova logida ko'rinadi.
- Topilmaga aylantirishdan oldin ta'sirsiz tasdiqlang.
