---
n: 16
slug: texnologiya-aniqlash
title: "Texnologiya aniqlash: header, fingerprint va framework izlari"
summary: "Web server va framework'ni header, cookie, HTML va xatti-harakat izlaridan aniqlash (WSTG-INFO-02 va INFO-08), dalil og'irligi va ishonch darajasi, nega versiya banner'i zaiflik isboti emas, HTTP standarti banner haqida nima deydi, himoyachi logi va ortiqcha ma'lumotni kamaytirish."
duration: 55
sources:
  - id: wstg-info-02
    note: "Web server fingerprinting: banner, header tartibi, noto'g'ri so'rovga javob; tuzatish: ma'lumotni yashirish, mustahkamlangan reverse proxy, yangilash"
  - id: wstg-info-08
    note: "Framework izlari: header, cookie, HTML manbasi, fayl va papkalar; yashirishning o'zi yetarli himoya emas"
  - id: rfc-9110
    note: "Server header ta'rifi: origin server ortiqcha mayda tafsilot bermasligi kerak"
  - id: attack-t1592
    note: "T1592 Gather Victim Host Information, sub-texnikalar (T1592.002 Software) va M1056 Pre-compromise"
quiz:
  - q: "Javobda `Server: nginx` bor, versiya yo'q. Hisobotda nima yoziladi?"
    options:
      - "Versiya ko'rsatilmagan, demak bu nginx'da ma'lum zaiflik yo'q"
      - "Versiya yashirilgani uchun eng eski zaif versiya deb yoziladi"
      - "Banner sozlangani uchun eng yangi versiya deb hisoblab yoziladi"
      - "nginx izi bor, versiya noma'lum: paket ro'yxati so'raladi"
    answer: 3
    explain: "Banner'da versiya bo'lmasligi sozlama natijasi, u yangi yoki eski ekanini aytmaydi. Taxminni fakt sifatida yozish false positive yoki false negative beradi."
  - q: "Banner `nginx/1.24.0 (Ubuntu)`. Upstream bo'yicha shu versiyaga tegishli CVE topdingiz. Keyingi to'g'ri qadam?"
    options:
      - "Paket reviziyasi va shartni tekshirish: backport bo'lishi mumkin"
      - "Banner versiyani ko'rsatgani uchun darhol kritik topilma yozish"
      - "Zaiflikni isbotlash uchun tayyor exploit bilan serverda sinab ko'rish"
      - "Ubuntu paketida upstream CVE bo'lmaydi deb, uni e'tiborsiz qoldirish"
    answer: 0
    explain: "1-darsda ko'rilganidek, distributivlar tuzatishni eski versiya raqamiga qo'shadi. Banner gipoteza beradi, tasdiqlash paket yoki vendor ma'lumoti bilan bo'ladi."
  - q: "Bitta javobda `x-powered-by: Fastify` bor va shundan Node.js ham aniqlandi. Bu ikki xulosa haqida nima to'g'ri?"
    options:
      - "Ikki mustaqil dalil bor: har bir xulosa ikkinchisini tasdiqlaydi"
      - "Node.js ishonchi Fastify'nikidan yuqori, chunki u asosiy server platformasi"
      - "Bitta dalildan ikki xulosa: header xato bo'lsa, ikkalasi ham xato"
      - "Header'larni proxy yoki server o'zgartira olmaydi, xulosalar aniq"
    answer: 2
    explain: "Ishonch hisobida dalillar mustaqil deb olinadi. Bir manbadan kelgan xulosalar bir-birini mustahkamlamaydi, header'ni esa server yoki proxy istalgancha yozishi mumkin."
  - q: "Mijoz \"`Server` header'ini o'chirdik, endi xavfsizmiz\" dedi. Eng aniq javob?"
    options:
      - "Ha: header bo'lmasa, hujumchi texnologiyani endi aniqlay olmaydi"
      - "Shovqin kamayadi, lekin boshqa izlar qoladi; asosiysi yangilash"
      - "Yo'q: `Server` header'ini o'chirish HTTP standartida taqiqlangan"
      - "Yo'q: buning mutlaqo foydasi yo'q, header'ni qaytarish kerak"
    answer: 1
    explain: "WSTG yashirishni tavsiya qilishi bilan birga, INFO-08 yashirishning o'zi faqat sodda hujumchini sekinlashtirishini aytadi. Server header'i majburiy emas; uni kamaytirish foydali, ammo patch o'rnini bosmaydi."
  - q: "`lab.osint.fingerprint` passivmi yoki aktivmi?"
    options:
      - "Passiv: u faqat bitta oddiy GET so'rovini yuboradi"
      - "Passiv: serverda hech narsani o'zgartirmay, o'qiydi"
      - "Server 200 qaytarsa aktiv, boshqa kodda esa passiv"
      - "Aktiv: so'rov nishonga boradi va web log'da qoladi"
    answer: 3
    explain: "Tasnif yozadi-o'qiydi farqiga emas, paket nishonga borishiga qarab qilinadi (9-dars). Bitta oddiy so'rov ham aktiv va ruxsat doirasida bo'lishi kerak."
  - q: "Uchinchi tomon CNAME'ida turgan `status.avtopark.test` texnologiyasini aniqlash so'raldi. Nima qilasiz?"
    options:
      - "Ruxsatsiz so'rov yubormayman va uni inventarda uchinchi tomon xizmati deb qoldiraman"
      - "Bitta GET oddiy tashrif bilan bir xil va zararsiz, shuning uchun yuboraman"
      - "Mijoz tizimiga bog'lanmaslik uchun so'rovni boshqa IP manzildan yuboraman"
      - "Tanasiz HEAD so'rovi ruxsat talab qilmaydi, faqat header'larni olaman"
    answer: 0
    explain: "Server egasi provayder, mijoz uning nomidan ruxsat bera olmaydi. Manba IP yoki metodni o'zgartirish huquqiy holatni o'zgartirmaydi."
task:
  title: "Dalillardan ishonch darajasini hisoblash"
  prompt: |
    `verdict(signals)` funksiyasini yozing. `signals` bitta texnologiya uchun dalillar: `{ source, weight }` (0 dan 1 gacha), `source` - dalil kelgan joy (masalan `"header:server"`).
    1. Bir `source` dan bir nechta dalil bo'lsa, faqat eng katta `weight` olinadi (bitta manba o'zini ikki marta tasdiqlay olmaydi).
    2. Ishonch: `1 - (1 - w1)(1 - w2)...`, uch xonagacha yaxlitlanadi.
    3. Natija `{ confidence, label }`: kamida ikki turli manba va ishonch >= 0.9 bo'lsa `"ehtimoli yuqori"`; ishonch >= 0.6 bo'lsa `"gipoteza"`; aks holda `"zaif iz"`.
  lang: ts
  starter: |
    type Signal = { source: string; weight: number };

    function verdict(signals: Signal[]): { confidence: number; label: string } {
      // TODO: manba bo'yicha takrorni olib tashlang va label'ni qoidaga ko'ra tanlang
      const miss = signals.reduce((m, s) => m * (1 - s.weight), 1);
      const confidence = Math.round((1 - miss) * 1000) / 1000;
      return { confidence, label: confidence >= 0.9 ? "ehtimoli yuqori" : "zaif iz" };
    }

    console.log(verdict([{ source: "header:server", weight: 0.9 }, { source: "header:server", weight: 0.9 }]));
  solution: |
    type Signal = { source: string; weight: number };

    function verdict(signals: Signal[]): { confidence: number; label: string } {
      const best = new Map<string, number>();
      for (const s of signals) best.set(s.source, Math.max(best.get(s.source) ?? 0, s.weight));
      const miss = [...best.values()].reduce((m, w) => m * (1 - w), 1);
      const confidence = Math.round((1 - miss) * 1000) / 1000;
      const label = confidence >= 0.9 && best.size >= 2 ? "ehtimoli yuqori" : confidence >= 0.6 ? "gipoteza" : "zaif iz";
      return { confidence, label };
    }

    console.log(verdict([{ source: "header:server", weight: 0.9 }, { source: "header:server", weight: 0.9 }]));
  solutionNotes: |
    - `Map` har manba uchun eng kuchli dalilni saqlaydi, shuning uchun takror ishonchni sun'iy oshirmaydi.
    - "ehtimoli yuqori" uchun ikki shart: son va manbalar xilma-xilligi. Bitta header qancha aniq ko'rinsa ham, uni bitta sozlama yozadi.
    - Formula dalillar mustaqil deb faraz qiladi. Bu model, statistik o'lchov emas.
    - Eng yuqori label ham "tasdiqlangan" degani emas: tasdiq egasining paket yoki konfiguratsiya ma'lumoti bilan.
  checklist:
    - "bir manbadan faqat eng katta og'irlik"
    - "ishonch uch xonagacha yaxlitlanadi"
    - "yuqori label uchun kamida ikki manba"
    - "bo'sh ro'yxat \"zaif iz\" beradi"
---

## Muammo

Avtopark inventarida (15-dars) uchta tirik web xizmat ko'rindi: sayt, API va test paneli, ustiga VPN portali. Mijoz so'raydi: "Ular nimada ishlaydi va bizda eskirgan narsa bormi?" Javob keyingi ishni belgilaydi: qaysi testlar (37-46 darslar) va qaysi zaiflik ma'lumoti (29-dars) tegishli.

Keng tarqalgan xato banner'ni fakt deb o'qish. `Server: nginx/1.24.0 (Ubuntu)` ko'rindi, internetdan shu versiyaga CVE topildi, hisobotga "kritik" yozildi. Ubuntu esa tuzatishni backport qilgan bo'lishi mumkin, yoki header'ni oldindagi proxy yozayotgan bo'lishi mumkin. Teskari xato ham bor: versiya ko'rinmasa "eskirgan narsa yo'q" deyish.

## Asosiy g'oya

### Izlar qayerda

OWASP WSTG ikki testda shu ishni ajratadi: WSTG-INFO-02 web server, WSTG-INFO-08 framework fingerprint.

| Manba | Misol | Cheklovi |
|---|---|---|
| Response header | `Server`, `X-Powered-By` | server yoki proxy istalgan qiymat yozadi |
| Cookie nomi | ilovaga xos session cookie | nomni o'zgartirish oson |
| HTML va asset yo'llari | `/_next/static/`, meta `generator`, izoh | build sozlamasiga bog'liq |
| Xato sahifalari | standart 404 yoki xato formati | moslashtirilgan bo'lishi mumkin |
| Header tartibi va noto'g'ri so'rovga javob | implementatsiya xatti-harakati | ehtimoliy, aniq emas |
| Fayl nomlari va kengaytmalar | `robots.txt`, `.php` | qidirish ko'proq so'rov talab qiladi |

Birinchi uchtasi bitta oddiy sahifa so'rovidan o'qiladi. Qolganlari ko'proq va g'ayrioddiy so'rov yuboradi, logda ko'proq iz qoldiradi va RoE'da shunga yarasha kelishilishi kerak. Bu darsda faqat oddiy `GET` ishlatiladi.

ATT&CK bo'yicha hujumchining shu ishi T1592 (Gather Victim Host Information), dasturiy ta'minot qismi T1592.002.

### Standart nima deydi

RFC 9110 `Server` header'ini server ishlatayotgan dasturiy ta'minot haqidagi ma'lumot uchun belgilaydi va origin server unga keraksiz mayda tafsilot qo'ymasligi kerakligini aytadi: ortiqcha tafsilot ma'lum zaifligi bor dasturni topishni osonlashtiradi. Header majburiy emas va qiymati hech qanday tarzda tekshirilmaydi. U serverning o'zi haqidagi da'vosi.

## Chuqurroq: dalilni baholash

### Versiya va ishonch

Har iz uchta narsani beradi: texnologiya nomi, ba'zan versiya, va bizning ishonchimiz. Ishonchni oshiradigan narsa dalil soni emas, mustaqil manbalar. `Server` header'i ikki javobda takrorlansa, bu bitta dalil. Header va HTML asset yo'li birga kelsa, ikkita alohida manba.

Laboratoriya har imzoga og'irlik `w` beradi va `1 - (1 - w1)(1 - w2)...` bilan birlashtiradi. Og'irliklar modelniki, standart emas. Formula dalillar mustaqil deb faraz qiladi: bitta header'dan kelgan ikki xulosa (Fastify va undan Node.js) bu farazga kirmaydi.

Darajalarni hisobotda so'z bilan ajrating:

- **kuzatildi**: javobda aynan shu satr bor;
- **gipoteza**: satrdan texnologiya yoki versiya haqida xulosa;
- **tasdiqlandi**: egasi bergan paket ro'yxati, konfiguratsiya yoki autentifikatsiyali skan bilan.

Tashqi fingerprint birinchi ikki darajadan yuqoriga chiqmaydi.

### Nega javob aldaydi

- **Reverse proxy yoki CDN**: header oldingi qatlamniki, ilova orqada boshqa narsada.
- **Backport**: versiya raqami eski, kod tuzatilgan (1-dars).
- **Qo'lda o'zgartirilgan yoki soxta banner**: qasddan yoki meros konfiguratsiya.
- **Bitta host, ko'p ilova**: `/` bir texnologiya, `/api` boshqasi.
- **Kesh**: eski javob hali xizmat qilmoqda.

### So'rov soni va chuqurlik

Fingerprint chuqurligi ham kelishiladigan narsa. Bitta `GET /` oddiy tashrifga teng va ko'pincha yetarli: undan header, cookie va HTML keladi. Keyingi daraja metafayllarni (`robots.txt`, `sitemap.xml`) o'qish va mavjud bo'lmagan yo'ldan xato sahifasini olish. Eng shovqinlisi fayl va katalog nomlarini ro'yxat bo'yicha qidirish: u yuzlab 404 hosil qiladi va WAF yoki rate limit'ni ishga tushirishi mumkin. Qoida: savolga javob beradigan eng kam so'rov. Mijoz "nimada ishlaydi" deb so'rasa va egasi paket ro'yxatini bera olsa, tashqaridan chuqur qidirishning o'zi ortiqcha.

Autentifikatsiyali ko'rinish boshqa natija beradi. Login ortidagi sahifalar boshqa framework yoki eski modulni ko'rsatishi mumkin, lekin buning uchun test akkaunti va web sinovi ruxsati kerak (39-dars).

### Bitta topilmaning yozilishi

Test paneli misolida yomon va yaxshi yozuvni solishtiring.

Yomon: "`dev-panel` serverida eskirgan va zaif FleetPanel ishlayapti." Bu jumlada uchta tasdiqlanmagan da'vo bor: versiya haqiqiy, u eskirgan va u zaif.

Yaxshi: "`https://dev-panel.avtopark.test:8443/` javobida `Server: FleetPanel/2.3.1` va `fp_session` cookie'si kuzatildi. Gipoteza: FleetPanel 2.3.1 internetdan ochiq. Versiya egasining paket ma'lumoti bilan tasdiqlanmagan; zaiflik ma'lumoti bilan solishtirish keyingi bosqichda. Panelning internetdan ochiqligi versiyadan qat'i nazar ko'rib chiqilsin."

Ikkinchi yozuv mijozga darhol ikkita ish beradi: paket versiyasini tasdiqlash va panelni yopish haqida qaror. U keyinchalik versiya boshqa chiqsa ham noto'g'ri bo'lib qolmaydi.

### O'zgarishni kuzatish

Fingerprint natijasini vaqt bilan birga saqlang. Keyingi snapshot'da `Server` qiymati o'zgarsa, bu yangilanish, yangi proxy yoki boshqa ilova joylashtirilganini bildirishi mumkin. Retest'da esa avvalgi satr yo'qolgani tuzatish dalili emas: header yashirilgan, dastur o'zgarmagan bo'lishi mumkin. Tuzatishni paket yoki konfiguratsiya ma'lumoti bilan tekshiring.

## Misol: Avtopark web xizmatlari

> **Ta'lim maqsadida.** HTTP fingerprint so'rovlari faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda ularni faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Har URL'ga bitta `GET`. `lab.osint.fingerprint` javobni imzolar ro'yxati bilan solishtiradi.

```pt run
const lab = pt.lab();
for (const u of ["https://www.avtopark.test", "https://api.avtopark.test", "https://vpn.avtopark.test", "https://dev-panel.avtopark.test:8443"]) {
  const r = lab.osint.fingerprint(u);
  console.log(u, r.status);
  for (const t of r.tech) console.log("   ", t.name, t.version ?? "-", t.confidence, "|", t.evidence.join("; "));
}
```

```text
https://www.avtopark.test 200
    Next.js - 0.98 | header x-powered-by: Next.js; html: /_next/static/
    nginx 1.24.0 0.9 | header server: nginx/1.24.0
    Ubuntu - 0.6 | header server: (Ubuntu)
    React - 0.6 | html: data-reactroot
https://api.avtopark.test 404
    nginx - 0.9 | header server: nginx
    Fastify - 0.8 | header x-powered-by: Fastify
    Node.js - 0.7 | header x-powered-by: Fastify
https://vpn.avtopark.test 302
    TunnelGate SSL VPN 7.2.4 0.94 | header server: tg-httpd; html: TunnelGate SSL VPN 7.2.4
https://dev-panel.avtopark.test:8443 200
    FleetPanel 2.3.1 0.96 | header server: FleetPanel/2.3.1; cookie: fp_session
```

`www` da to'rt xulosa. Next.js ikki mustaqil izdan (header va asset yo'li) keldi, shuning uchun ishonch 0.98. React'ga yagona dalil HTML atributi, Ubuntu esa `Server` satridagi qavs ichidagi so'z. `api` da nginx versiyasiz, orqasida Fastify, undan Node.js: oxirgisi bilvosita. `vpn` mahsulot nomi va versiyasi HTML izohida ochiq turibdi. `dev-panel` versiyani header'da aytadi va cookie nomi uni qo'llab-quvvatlaydi: ichki test paneli internetda o'z versiyasini e'lon qilyapti. Bu hali zaiflik emas, lekin 29 va 32-darslarda zaiflik ma'lumoti bilan solishtiriladigan gipoteza.

### Javobni o'z qoidangiz bilan o'qish

Tayyor imzolar har narsani qamramaydi. `detect` olingan javob ustida ishlaydi va yangi so'rov yubormaydi, shuning uchun bitta javobni qayta-qayta tahlil qilish mumkin. Masalan xavfsizlik header'lari va cookie flag'larini tekshiramiz:

```pt run
const lab = pt.lab();
for (const u of ["https://vpn.avtopark.test", "https://dev-panel.avtopark.test:8443"]) {
  const r = lab.osint.fingerprint(u);
  console.log(u);
  console.log("   server:", r.headers.server, "| hsts:", r.headers["strict-transport-security"] ?? "yo'q");
  for (const c of r.cookies)
    console.log("   cookie", c.split("=")[0], "Secure:", /;\s*Secure/i.test(c), "HttpOnly:", /;\s*HttpOnly/i.test(c));
}
```

```text
https://vpn.avtopark.test
   server: tg-httpd | hsts: yo'q
   cookie tg_lang Secure: true HttpOnly: false
https://dev-panel.avtopark.test:8443
   server: FleetPanel/2.3.1 | hsts: yo'q
   cookie fp_session Secure: false HttpOnly: false
```

Modelda ikkala javobda HSTS yo'q, `vpn` cookie'sida `HttpOnly` yo'q, `dev-panel` session cookie'sida esa `Secure` ham, `HttpOnly` ham yo'q. Bular fingerprint paytida yo'l-yo'lakay ko'rinadigan konfiguratsiya kuzatuvlari (33 va 41-darslar). `tg_lang` til sozlamasiga o'xshaydi: unda flag yo'qligi session cookie'dagidek og'ir emas. Cookie nomi uning vazifasini aytmaydi, buni tekshirib yozing.

### Himoyachi logi

```pt run
const lab = pt.lab();
lab.osint.fingerprint("https://www.avtopark.test");
lab.osint.fingerprint("https://dev-panel.avtopark.test:8443");
for (const e of lab.eng.events({ source: "web" }))
  console.log(e.time, e.host, e.data.method, e.data.path, e.data.status, e.src, e.data.userAgent);
console.log(lab.eng.tryAuthorize("web", "status.avtopark.test").ok);
```

```text
2026-03-02 09:00 www.avtopark.test GET / 200 203.0.113.66 ptlab-fingerprint/1.0
2026-03-02 09:00 dev-panel.avtopark.test GET / 200 203.0.113.66 ptlab-fingerprint/1.0
false
```

Har so'rov access log'da: vaqt, manba IP, yo'l, status va `User-Agent`. Bitta `GET /` oddiy tashrifdan farq qilmaydi, shuning uchun uni alohida hujum belgisi deb bo'lmaydi. `User-Agent` mijoz yozadigan qiymat: pentester o'zini tanitadigan qiymat qo'ysa, himoyachi test trafigini ajratadi, lekin himoyachi unga yagona belgi sifatida tayanmasligi kerak. Oxirgi qator `false`: `status` uchinchi tomonniki.

### Mashq: dalil ishonchi

`verdict(signals)` bitta manbadan takrorlangan dalilni ikki marta hisoblamasin va yuqori darajani faqat ikki manbada bersin.

```pt run
type Signal = { source: string; weight: number };

function verdict(signals: Signal[]): { confidence: number; label: string } {
  // TODO: manba bo'yicha takrorni olib tashlang va label'ni qoidaga ko'ra tanlang
  const miss = signals.reduce((m, s) => m * (1 - s.weight), 1);
  const confidence = Math.round((1 - miss) * 1000) / 1000;
  return { confidence, label: confidence >= 0.9 ? "ehtimoli yuqori" : "zaif iz" };
}

console.log(verdict([{ source: "header:server", weight: 0.9 }, { source: "header:server", weight: 0.9 }]));
```

```pt test
const h = { source: "header:server", weight: 0.9 };
check("takror dalil ishonchni oshirmaydi", () => verdict([h, h]).confidence === 0.9);
check("bitta manba yuqori daraja bermaydi", () => verdict([h]).label === "gipoteza");
check("ikki manba birlashadi", () => {
  const v = verdict([{ source: "header:x-powered-by", weight: 0.9 }, { source: "html", weight: 0.8 }]);
  return v.confidence === 0.98 && v.label === "ehtimoli yuqori";
});
check("zaif iz", () => verdict([{ source: "cookie", weight: 0.3 }]).label === "zaif iz");
check("manbada eng katta og'irlik olinadi", () => verdict([{ source: "html", weight: 0.2 }, { source: "html", weight: 0.7 }]).confidence === 0.7);
check("dalilsiz", () => verdict([]).confidence === 0 && verdict([]).label === "zaif iz");
```

## Qachon qo'llamaslik kerak

**Banner'dan zaiflik topilmasi yozmang.** Fingerprint gipoteza beradi. Tasdiqlanmagan "eskirgan versiya" topilmasi mijoz jamoasini behuda ishlatadi.

**Skaner natijasini ko'chirmang.** Fingerprint vositasi bergan texnologiya ro'yxatida dalil satrini ko'rmasdan hisobotga qo'shmang: imzo tasodifiy so'zga ham mos kelishi mumkin.

**Mo'rt tizimga g'ayrioddiy so'rov yubormang.** Noto'g'ri formatli so'rov bilan fingerprint qilish eski qurilma yoki sanoat tizimida xatoga olib kelishi mumkin. Bunday usul RoE'da alohida kelishiladi.

**Uchinchi tomon xizmatiga so'rov yubormang.** CDN va SaaS javobi provayder platformasini ko'rsatadi, mijoz ilovasini emas.

**To'liqlikka da'vo qilmang.** `/` sahifasining izi butun ilovaning texnologiya ro'yxati emas. Ichki xizmatlar, navbat va ma'lumotlar bazasi bu usulda ko'rinmaydi.

## Himoyachi nuqtai nazaridan

Fingerprint'ni to'liq to'xtatib bo'lmaydi: ATT&CK T1592 uchun M1056 (Pre-compromise) mitigatsiyasida oldini olish qiyinligi va tashqariga chiqadigan ma'lumotni kamaytirish aytiladi. Kamaytirish arzon:

```ini
# nginx.conf, http bloki: versiyani Server header'idan olib tashlaydi
server_tokens off;
```

Next.js `X-Powered-By` header'ini default qo'shadi; `next.config.js` da `poweredByHeader: false` uni o'chiradi. HTML izohidagi mahsulot versiyasi, xato sahifasidagi stack trace va test panelining o'zi ham tekshiriladi. Eng muhim chora panelni internetdan yopish: VPN yoki ruxsat ro'yxati ortida turgan `dev-panel` versiyasini hech kim o'qimaydi.

WSTG mustahkamlangan reverse proxy va yangilashni ham tavsiya qiladi. Yashirish yangilash o'rnini bosmaydi.

**Hisobotga** har kuzatuv uchun URL, vaqt, aynan ko'ringan satr, xulosa darajasi (kuzatildi, gipoteza, tasdiqlandi) va tavsiya yoziladi. Tekshirilmagan yo'llar ham ko'rsatiladi.

## Xulosa

- Header, cookie, HTML va xatti-harakat turli kuchdagi izlar; har birini server egasi o'zgartira oladi.
- Ishonch mustaqil manbalardan keladi, bir dalilni takrorlash uni oshirmaydi.
- Versiya banner'i gipoteza: backport va proxy sabab tasdiq egasining ma'lumoti bilan.
- Fingerprint aktiv amal: web log'da qoladi va scope doirasida bajariladi.
- Ortiqcha tafsilotni olib tashlash foydali, asosiy himoya esa yangilash va keraksiz panelni yopish.
