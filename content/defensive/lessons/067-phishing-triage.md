---
n: 67
slug: phishing-triage
title: "Phishing triage: header, havola va biriktirma tahlili"
summary: "Shubhali xatni xavfsiz tekshirish: Received zanjiri va ishonchli chegara, Authentication-Results, havola va biriktirma belgilari, kim bosganini aniqlash va tozalash."
duration: 60
sources:
  - id: attack-t1566
    note: "T1566 Phishing va uning kichik texnikalari: biriktirma, havola, xizmat orqali, ovoz"
  - id: rfc-5322
    note: "Xat formati: From, Sender, Reply-To va trace maydonlari (Return-Path, Received)"
  - id: rfc-8601
    note: "Authentication-Results sarlavhasi va begona natijalarni o'chirish talabi"
  - id: cisa-phishing-guide
    note: "Phishing'dan himoya choralari va buzilgan akkaunt yoki malware bo'lganda javob qadamlari"
quiz:
  - q: "`Received` sarlavhalarini qaysi tartibda o'qiysiz va qaysilariga ishonasiz?"
    options:
      - "Yuqoridan pastga vaqt tartibida o'qiladi, SPF o'tgan xatda hamma satrga teng ishoniladi"
      - "Pastdan yuqoriga o'qiladi, lekin faqat o'z serverlarimiz qo'shgan satrlarga ishoniladi"
      - "Faqat eng pastki satrga ishoniladi, chunki asl manbani birinchi server yozib qo'ygan bo'ladi"
      - "Vaqt tamg'asi bo'yicha saralanadi, keyin eng erta vaqtli satr haqiqiy manba deb olinadi"
    answer: 1
    explain: "Chegaradan pastdagi satrlarni yuboruvchi o'zi yozishi mumkin, shuning uchun o'z shlyuzingiz qo'shgan satr ishonchli boshlang'ich nuqta."
  - q: "Xatda ikkita `Authentication-Results` bor: biri `mail.avtopark.test`, ikkinchisi `mx.begona.test` nomidan `dmarc=pass`. Nima qilinadi?"
    options:
      - "`mx.begona.test` natijasi ham qabul qilinadi, chunki u xat yo'lidagi avvalgi server"
      - "Ikkita natijadan yaxshirog'i olinadi: bitta `dmarc=pass` bo'lsa, xat o'tgan hisoblanadi"
      - "Faqat o'z shlyuzimiz `mail.avtopark.test` qo'shgani o'qiladi, begonasi hisobga olinmaydi"
      - "Ikki natija ziddiyatli bo'lsa, ikkalasi ham bekor qilinib, DMARC `none` deb yoziladi"
    answer: 2
    explain: "RFC 8601 bo'yicha qabul qiluvchi o'z identifikatorini da'vo qiladigan begona sarlavhalarni o'chiradi; boshqa nomlardagisiga ishonish asos talab qiladi."
  - q: "`https://avtopark.test@203.0.113.41/x` havolasining haqiqiy hosti qaysi?"
    options:
      - "avtopark.test"
      - "test"
      - "x"
      - "203.0.113.41"
    answer: 3
    explain: "`@` dan oldingi qism URL'da foydalanuvchi ma'lumoti, host `@` dan keyin."
  - q: "Xat 40 kishiga yetkazilgan, 3 kishi havolani bosgan. Qidiruv va tozalash kimlarga qaratiladi?"
    options:
      - "Xat 40 qutidan olinadi, 3 kishining qurilma va akkaunti chuqur tekshiriladi"
      - "Xat faqat 3 kishining qutisidan olinadi, chunki qolgan 37 kishi havolaga qiziqmagan"
      - "Xat qutilarda qoldirilib, domen bloklanadi va 40 kishiga ogohlantirish yuboriladi"
      - "40 kishining hammasi qurilmasi ajratiladi va paroli almashtiriladi, xat esa dalil uchun qoladi"
    answer: 0
    explain: "Bosmaganlar keyin bosishi mumkin, shuning uchun xat hammadan olib tashlanadi. Bosganlarda esa parol kiritish va fayl ishga tushishi alohida tekshiriladi."
  - q: "Foydalanuvchi soxta sahifaga parol kiritganini aytdi. Birinchi navbatda?"
    options:
      - "Soxta domenni shlyuz va proxy'da bloklab, boshqa oluvchilar kirmasligini ta'minlash"
      - "Parolni almashtirish, sessiyalarni bekor qilish, MFA va pochta qoidalarini tekshirish"
      - "Kompyuterni darhol formatlab, operatsion tizimni qayta o'rnatish va parolni keyinroq o'zgartirish"
      - "MFA yoqilganini tekshirish: yoqilgan bo'lsa, parol o'zi yetarli emas va hodisa yopiladi"
    answer: 1
    explain: "Akkaunt buzilgan bo'lishi mumkin: faqat xatni o'chirish berilgan sessiyani va o'rnatilgan qoidalarni yo'qotmaydi."
  - q: "Shubhali biriktirmani tekshirishda qaysi ish to'g'ri?"
    options:
      - "Ish kompyuterida internetni uzib ochish: antivirus zararli kontentni to'xtatib qoladi"
      - "Faylni IT jamoasiga oddiy biriktirma sifatida yuborib, bir necha kishiga ochib ko'rishni so'rash"
      - "Ochmasdan hash va metama'lumotini olish, kerak bo'lsa faqat ajratilgan sandboxda tekshirish"
      - "Kengaytmani `.txt` ga o'zgartirib matn muharririda ochish, shunda fayl ishga tushmaydi"
    answer: 2
    explain: "Fayl ochilmaydi. Hash bo'yicha qidiruv va ajratilgan muhit xavfni kamaytiradi; tashqi xizmatga fayl yuklashda maxfiylik qoidasi hisobga olinadi."
task:
  title: "Kim oldi, kim bosdi, qaysi daraja"
  lang: ts
  prompt: |
    `triage(events, host)` funksiyasini tuzating. Natija: `delivered` - havolasida shu host bor va `action` qiymati `delivered` bo'lgan xat oluvchilar manzillari (takrorsiz); `clicked` - xat **yetkazilgandan keyin** shu hostga proxy so'rov yuborgan oluvchilar (nom, takrorsiz); `level`: `hodisa` (bosgan bor), `cheklash` (yetkazilgan, bosgan yo'q), `bloklangan` (yetkazilmagan). Hostni URL'ning host qismi bo'yicha aniq solishtiring.
  starter: |
    type Ev = { t: number; source: string; user?: string; data: Record<string, any> };

    // Boshlang'ich kod: bloklangan xatlar ham "yetkazilgan", har qanday so'rov "bosgan" deb sanaladi.
    export function triage(events: Ev[], host: string) {
      const mails = events.filter((e) => e.source === "mail" && (e.data.urls ?? []).some((u: string) => u.includes(host)));
      const delivered = mails.map((e) => String(e.data.to));
      const clicked = events.filter((e) => e.source === "proxy" && e.data.host === host).map((e) => e.user!);
      return { delivered, clicked, level: clicked.length ? "hodisa" : "cheklash" };
    }

    const d = soc.day({ scenarios: ["phishing-endpoint"] });
    console.log(triage(d.events, "avtopark-hujjat.test"));
  solution: |
    type Ev = { t: number; source: string; user?: string; data: Record<string, any> };

    export function triage(events: Ev[], host: string) {
      const got = new Map<string, number>(); // foydalanuvchi -> birinchi yetkazilgan vaqt
      const addr = new Set<string>();
      for (const e of events) {
        if (e.source !== "mail" || e.data.action !== "delivered") continue;
        if (!(e.data.urls ?? []).some((u: string) => new URL(u).hostname === host)) continue;
        addr.add(String(e.data.to));
        const user = String(e.data.to).split("@")[0];
        got.set(user, Math.min(got.get(user) ?? e.t, e.t));
      }
      const clicked = [...new Set(events
        .filter((e) => e.source === "proxy" && e.data.host === host && got.has(e.user!) && e.t >= got.get(e.user!)!)
        .map((e) => e.user!))];
      const level = clicked.length ? "hodisa" : addr.size ? "cheklash" : "bloklangan";
      return { delivered: [...addr], clicked, level };
    }

    const d = soc.day({ scenarios: ["phishing-endpoint"] });
    console.log(triage(d.events, "avtopark-hujjat.test"));
  solutionNotes: |
    - `includes` bilan qidirish `host` qatnashgan boshqa manzillarni ham tutadi: URL'ning `hostname` qismi solishtiriladi.
    - Bloklangan xat yetkazilgan hisoblanmaydi.
    - So'rov faqat oluvchidan va xatdan keyin bo'lsa "bosgan" sanaladi.
    - Proxy logida yo'q bosish (mobil, uy tarmog'i) ko'rinmaydi: bu yechim chegarasi.
  checklist:
    - "Faqat yetkazilgan xatlar sanaladi"
    - "Host aniq solishtiriladi"
    - "Xatdan oldingi so'rov bosish emas"
    - "Bir foydalanuvchi bir marta sanaladi"
    - "Uch daraja to'g'ri ajratiladi"
---

## Muammo

Soat 10:20 da IT bo'limidagi backend dasturchi yozadi: "Ish haqi haqidagi xat shubhali tuyuldi, lekin havolani bosib qo'ydim". Xat bir nechta kishiga kelgan. Navbatchining vazifasi uch savolga tez javob berish: bu xat nima, kim oldi va kim bosdi, nimani tozalash kerak.

Ko'p xato shu yerda tug'iladi. Tahlilchi havolani o'z brauzerida ochib ko'radi. "From" nomiga ishonadi. Bitta qutidan xatni o'chirib alertni yopadi, qolgan oluvchilar va foydalanuvchi qurilmasi esa tekshirilmay qoladi. Bu darsda xavfsiz va tartibli triage'ni o'rganamiz.

## Asosiy g'oya

Phishing MITRE ATT&CK'da T1566: biriktirma (T1566.001), havola (T1566.002), uchinchi xizmat orqali (T1566.003) va ovozli (T1566.004) ko'rinishlari bor. Ya'ni kanal faqat pochta emas: messenjer va telefon ham kirish nuqtasi.

Triage'ning tartibi:

1. **Saqlash.** Asl xat (to'liq sarlavhalar bilan) nusxasi olinadi. Forward qilingan matn yoki skrinshot sarlavhalarni yo'qotadi.
2. **Sarlavha.** Qayerdan kelgan, kimdan deb ko'rsatilgan, javob qayerga ketadi.
3. **Mazmun belgilar.** Havola hosti, biriktirma turi, so'ralayotgan harakat.
4. **Qamrov.** Kim oldi, kim bosdi, kim ma'lumot kiritdi yoki fayl ochdi.
5. **Javob.** Olib tashlash, bloklash, akkaunt va qurilmani tekshirish, xabar berish.

```mermaid
flowchart TD
  A["Foydalanuvchi xabari yoki shlyuz alerti"] --> B["Asl xatni saqlash"]
  B --> C["Sarlavha, havola, biriktirma belgilari"]
  C --> D["Kim oldi va kim bosdi"]
  D -->|"bosgan yo'q"| E["Olib tashlash va bloklash"]
  D -->|"bosgan bor"| F["Akkaunt va qurilmani tekshirish"]
  F --> G["Parol, sessiya, qurilmani ajratish"]
```

Eng muhim qoida: havola ochilmaydi, fayl ishga tushirilmaydi. Hisobotda havola zararsizlantirilgan ko'rinishda yoziladi, masalan `hxxps://avtopark-hujjat[.]test/varaqa`, shunda tasodifan bosib bo'lmaydi.

## Chuqurroq: sarlavha, havola, biriktirma

### Kimdan va qayerdan

RFC 5322 bo'yicha `From` muallifni, `Sender` yuborgan agentni, `Reply-To` javob manzilini ko'rsatadi, bular yuboruvchi yozadigan maydonlar. `Return-Path` konvert manzilidan yetkazishda qo'shiladi. `Received` satrlarini esa har bir server xat tepasiga qo'shadi, shuning uchun vaqt tartibi pastdan yuqoriga.

Ishonch chegarasi shu: o'z serverlaringiz qo'shgan satr ishonchli, undan pastdagilarini yuboruvchi to'qib yozishi mumkin. Chegaradagi satr ulangan IP'ni ko'rsatadi, bu triage'dagi eng ishonchli manba faktidir.

`Authentication-Results` (RFC 8601) SPF, DKIM va DMARC natijalarini yozadi (66-darsda batafsil). Standart qabul qiluvchidan o'z identifikatorini da'vo qiluvchi tashqaridan kelgan sarlavhalarni o'chirishni talab qiladi. Boshqa nom bilan qo'shilgan sarlavha natijasiga tayanmang.

### Belgilar jadvali

| Belgi | Nimani bildiradi | Qonuniy sabab bo'lishi mumkinmi |
|---|---|---|
| Ko'rsatiladigan nomda boshqa manzil | foydalanuvchi adashishi uchun | deyarli yo'q |
| `Reply-To` boshqa domenda | javob begona qutiga ketadi | ro'yxat va yordam xizmatlarida bor |
| `Return-Path` boshqa domenda | boshqa xizmat yuborgan | ommaviy xat xizmatlarida odatiy |
| O'xshash domen | brend taqlidi | ba'zan sherik yoki sotib olingan domen |
| Havola matni va hosti farqli | yashirilgan manzil | kuzatuv havolalari |
| Shoshilinchlik, to'lov, parol so'rovi | ijtimoiy muhandislik belgisi | haqiqiy eslatmalar ham shunday |

Yolg'iz belgi hukm emas. Bir nechtasining birga kelishi, ayniqsa o'xshash domen va ma'lumot so'rovi, ustuvorlikni oshiradi.

### Havolani o'qish

URL'da haqiqiy host `@` dan keyingi va birinchi `/` dan oldingi qism. Domenning ro'yxatdan o'tgan qismi o'ngdan o'qiladi: `avtopark.test.hisob-kirish.example` aslida `hisob-kirish.example` domenida. Xalqaro harflar DNS'da `xn--` bilan boshlanadigan punycode ko'rinishida yoziladi va tashqi ko'rinishi tanish harfga o'xshashi mumkin. Qisqartirilgan havola va redirect yakuniy manzilni yashiradi: uni faqat ajratilgan vosita orqali aniqlang.

### Biriktirma

Fayl ochilmaydi. Avval nomi, haqiqiy turi (imzosi), hajmi va hash qiymati olinadi. Shubha ostida: bajariladigan fayllar va konteynerlar, qo'sh kengaytma, makrosli Office hujjatlari, brauzerda ochiladigan `.html` fayllar, o'ngdan chapga yozish belgisi bilan yasalgan nomlar. Tashqi tahlil xizmatiga fayl yuklashdan oldin tashkilot qoidasini tekshiring: faylda shaxsga doir ma'lumot bo'lishi mumkin va ochiq xizmatga yuklangan fayl boshqalarga ko'rinishi mumkin.

### Xulosa darajalari

Triage natijasi aniq so'z bilan yozilsin, chunki keyingi ish shunga bog'liq.

| Xulosa | Belgisi | Javob |
|---|---|---|
| Qonuniy | manba tasdiqlangan, biznes sababi bor | yopish, sababini yozish |
| Keraksiz (spam, reklama) | aldash va zarar yo'q | filtr sozlash |
| Phishing, ta'sirsiz | zararli niyat bor, hech kim harakat qilmagan | olib tashlash va bloklash |
| Phishing, harakat qilingan | havola bosilgan, ma'lumot kiritilgan yoki fayl ochilgan | hodisa ochish, akkaunt va qurilma tekshiruvi |
| Noaniq | ma'lumot yetmaydi | eskalatsiya, muddat belgilash |

"Noaniq" ham javob. Uni "qonuniy" ga aylantirib yopish eng qimmat xato bo'ladi.

Eskalatsiya mezonini oldindan yozib qo'ying. Masalan: parol kiritilgan, administrator yoki moliya xodimi oluvchi, to'lov rekvizitini o'zgartirish so'ralgan, yoki bitta xat o'nlab qutiga kelgan bo'lsa, navbatchi ikkinchi darajaga o'tkazadi (6-darsdagi tartib). To'lov va hisob raqami bilan bog'liq firibgarlik alohida mavzu (68-dars).

### Foydalanuvchi bilan suhbat

Xabar bergan xodimdan so'raladigan savollar kam va aniq: havolani bosdingizmi, sahifada biror narsa kiritdingizmi, fayl ochdingizmi, qaysi qurilmadan, soat nechada? Uning javobi log bilan solishtiriladi, lekin logdan ustun qo'yilmaydi: odam vaqtni yoki qurilmani adashtirishi mumkin, log esa telefondagi bosishni ko'rmasligi mumkin. Ikkisi bir-birini to'ldiradi. Javob berish oson bo'lsin va ayblov ohangi bo'lmasin.

## Misol: ish haqi varaqasi haqidagi xat

> **Ta'lim maqsadida.** Phishing xati va undan keyingi izlar sintetik loglarda berilgan; ruxsatsiz kirish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini), xodim pochtasini esa faqat vakolat va zarur hajmda ko'ring (O'RQ-547, 10 va 19-moddalar, kurs talqini). Batafsil: 2-dars.

`soc.mail` - laboratoriya modeli, belgilarni topish qoidalari o'qitish uchun soddalashtirilgan. Real shlyuzlar ancha ko'p signalni hisoblaydi. Avval sarlavhalarni o'qiymiz. Ikkinchi `Authentication-Results` satrini kimdir tashqaridan qo'shib qo'ygan.

```soc run
const raw = `Return-Path: <bounce@tarqatma.example.net>
Authentication-Results: mail.avtopark.test; spf=pass smtp.mailfrom=tarqatma.example.net; dkim=none; dmarc=none header.from=avtopark-hujjat.test
Authentication-Results: mx.begona.test; spf=pass; dkim=pass; dmarc=pass
Received: from mx.avtopark-hujjat.test (unknown [203.0.113.41]) by mail.avtopark.test with ESMTPS; Tue, 03 Mar 2026 10:00:05 +0500
Received: from pc (localhost [127.0.0.1]) by mx.avtopark-hujjat.test with ESMTP; Tue, 03 Mar 2026 09:59:58 +0500
From: "info@avtopark.test" <buxgalteriya@avtopark-hujjat.test>
Reply-To: javob@tashqi-pochta.test
To: s.toirova@avtopark.test
Subject: Yangilangan ish haqi varaqasi
Date: Tue, 03 Mar 2026 09:59:50 +0500

Matn
`;
for (const h of soc.mail.received(raw, "avtopark.test"))
  console.log(`${h.trusted ? "ishonchli " : "tekshirilmagan"} ${h.ip} -> ${h.by} ${soc.time.local(h.t)}`);
for (const f of soc.mail.headers(raw, { trusted: ["avtopark.test"], authservId: "mail.avtopark.test" }))
  console.log("- " + f);
```

```text
tekshirilmagan 127.0.0.1 -> mx.avtopark-hujjat.test 2026-03-03 09:59:58
ishonchli  203.0.113.41 -> mail.avtopark.test 2026-03-03 10:00:05
- ko'rsatiladigan nomda boshqa manzil (avtopark.test), haqiqiy domen avtopark-hujjat.test
- reply-to boshqa domenda: tashqi-pochta.test
- return-path boshqa domenda: tarqatma.example.net
- From domeni avtopark.test ga taqlid: brend nomiga qo'shimcha so'z
- dkim=none
- dmarc=none
- begona Authentication-Results (mx.begona.test): ishonmang
```

Ishonchli satr bitta: xat bizning shlyuzga `203.0.113.41` dan kelgan. Undan pastdagi satr yuboruvchi tomonniki. `spf=pass` belgilar orasida yo'q, lekin u begona `tarqatma.example.net` domeni uchun, ya'ni `From` haqida hech narsa aytmaydi.

Endi havola va fayl nomlarini ochmasdan tahlil qilamiz.

```soc run
const links: [string, string][] = [
  ["https://avtopark-hujjat.test/varaqa", "https://avtopark.test/varaqa"],
  ["http://198.51.100.99/kirish", "Kirish"],
  ["https://avtopark.test@203.0.113.41/x", ""],
  ["https://docs.avtopark.test/a", "Hujjat"],
];
for (const [link, text] of links) {
  const r = soc.mail.url(link, { text, trusted: ["avtopark.test"] });
  console.log(`${r.host}: ${r.findings.join("; ") || "belgi yo'q"}`);
}
for (const name of ["varaqa.pdf", "varaqa.pdf.exe", "hisobot.docm", "rasm.html"])
  console.log(`${name}: ${soc.mail.attachment(name).join("; ") || "belgi yo'q"}`);
```

```text
avtopark-hujjat.test: matnda avtopark.test, aslida avtopark-hujjat.test; avtopark.test ga taqlid: brend nomiga qo'shimcha so'z
198.51.100.99: himoyasiz sxema: http:; domen o'rniga IP manzil
203.0.113.41: "@" dan oldingi qism host emas, haqiqiy host: 203.0.113.41; domen o'rniga IP manzil
docs.avtopark.test: belgi yo'q
varaqa.pdf: belgi yo'q
varaqa.pdf.exe: bajariladigan yoki konteyner turi; ikki kengaytma
hisobot.docm: makrosli Office hujjati
rasm.html: brauzerda ochiladigan fayl
```

"Belgi yo'q" xavfsiz degani emas: `varaqa.pdf` ichida ham zararli kontent bo'lishi mumkin, model faqat nomni ko'radi.

Keyingi savol: kim oldi va kim bosdi. Buning uchun pochta logi proxy logi bilan bog'lanadi.

```soc run
const d = soc.day({ scenarios: ["phishing-endpoint"] });
const s = soc.mail.scope(d.events, { urlHost: "avtopark-hujjat.test" });
console.log(`xatlar: ${s.messages.length}, yetkazilgan: ${s.delivered.length}`);
console.log(`bosgan: ${s.clicked.join(", ")}`);
console.log(`bosmagan: ${s.notClicked.join(", ")}`);
for (const e of d.events.filter((e) => e.host === "ws-117" && e.t >= 1772514890 && e.t < 1772514990))
  console.log(soc.time.local(e.t), e.source, e.source === "sysmon" ? String(e.data.Image).split("\\").pop() : String(e.data.host ?? e.data.query));
```

```text
xatlar: 4, yetkazilgan: 4
bosgan: s.toirova
bosmagan: u.sobirov@avtopark.test, l.jalolova@avtopark.test, f.olimova@avtopark.test
2026-03-03 10:15:00 dns avtopark-hujjat.test
2026-03-03 10:15:00 proxy avtopark-hujjat.test
2026-03-03 10:16:00 sysmon WINWORD.EXE
2026-03-03 10:16:05 sysmon powershell.exe
2026-03-03 10:16:20 sysmon powershell.exe
```

To'rt kishi xatni oldi, `s.toirova` bosdi. Proxy so'rovidan bir daqiqa keyin uning kompyuterida `WINWORD.EXE`, so'ng `powershell.exe` ishga tushgan. Bu zanjir "havola bosildi" darajasidan yuqori: endpoint hodisasi va endpoint tekshiruvi boshlanadi (53, 55 va 86-darslar). Bu yerda muhimi, qamrov proxy logiga tayanadi: uyda yoki telefondan bosilgan havola ko'rinmasligi mumkin.

### Javob va tozalash

CISA qo'llanmasi buzilgan akkaunt yoki malware aniqlanganda: akkauntlarni qayta berish, kirishlarni audit qilish, zararlangan ish stansiyasini ajratish, malware'ni mutaxassisga tahlil qildirish, yo'q qilish va tizimni tiklab, ishlashini tasdiqlashni tavsiya etadi. Triage bosqichida bunga quyidagilar qo'shiladi:

- xatni barcha qutilardan olib tashlash (pochta tizimingizning qidirib-o'chirish vositasi bilan, audit izi saqlanadi);
- domen, URL va yuboruvchi IP'ni shlyuz hamda proxy'da bloklash;
- parol kiritilgan bo'lsa: parol, sessiya va tokenlar, MFA qurilmalari, pochta qoidalari;
- oluvchilarga qisqa xabar: xatni ochmang, bosgan bo'lsangiz ayting, jazolanmaysiz.

Oxirgi gap muhim: jazodan qo'rqqan xodim xabar bermaydi va signal yo'qoladi.

### Hisobotga nima yoziladi

Shu holat uchun qisqa yozuv: yuboruvchi `buxgalteriya@avtopark-hujjat[.]test`, ulangan IP `203.0.113.41`, SPF o'tgan, lekin boshqa domen uchun, DKIM va DMARC yo'q, mavzu "Yangilangan ish haqi varaqasi", havola hosti `avtopark-hujjat[.]test`, to'rtta oluvchi, bittasi bosgan, `ws-117` da hujjat dasturidan keyin `powershell.exe`. Xulosa: phishing, harakat qilingan, hodisa ochildi. Har bir da'vo yonida manba (pochta, proxy, sysmon logi) va vaqt turishi kerak, aks holda keyingi smena uni qayta tekshirishga majbur bo'ladi.

### Mashq: qamrov va darajani hisoblang

Boshlang'ich kod bloklangan xatni yetkazilgan deb, har qanday so'rovni bosish deb hisoblaydi.

```soc run
type Ev = { t: number; source: string; user?: string; data: Record<string, any> };

// Boshlang'ich kod: bloklangan xatlar ham "yetkazilgan", har qanday so'rov "bosgan" deb sanaladi.
export function triage(events: Ev[], host: string) {
  const mails = events.filter((e) => e.source === "mail" && (e.data.urls ?? []).some((u: string) => u.includes(host)));
  const delivered = mails.map((e) => String(e.data.to));
  const clicked = events.filter((e) => e.source === "proxy" && e.data.host === host).map((e) => e.user!);
  return { delivered, clicked, level: clicked.length ? "hodisa" : "cheklash" };
}

const d = soc.day({ scenarios: ["phishing-endpoint"] });
console.log(triage(d.events, "avtopark-hujjat.test"));
```

```soc test
const h = "avtopark-hujjat.test";
const mail = (t: number, to: string, action = "delivered", url = `https://${h}/v`) => ({ t, source: "mail", data: { to: `${to}@avtopark.test`, urls: [url], action } });
const proxy = (t: number, user: string) => ({ t, source: "proxy", user, data: { host: h } });
check("ssenariyda bitta bosgan", () => { const r = triage(soc.day({ scenarios: ["phishing-endpoint"] }).events, h); return r.level === "hodisa" && r.delivered.length === 4 && r.clicked.join() === "s.toirova"; });
check("bloklangan xat yetkazilmagan", () => { const r = triage([mail(10, "a", "quarantined")], h); return r.delivered.length === 0 && r.level === "bloklangan"; });
check("xatdan oldingi so'rov bosish emas", () => { const r = triage([proxy(5, "a"), mail(10, "a")], h); return r.clicked.length === 0 && r.level === "cheklash"; });
check("oluvchi bo'lmagan so'rov sanalmaydi", () => triage([mail(10, "a"), proxy(20, "b")], h).clicked.length === 0);
check("takror bosish bir marta", () => triage([mail(10, "a"), mail(11, "a"), proxy(20, "a"), proxy(30, "a")], h).clicked.length === 1);
check("host qismi aniq solishtiriladi", () => triage([mail(10, "a", "delivered", `https://${h}.boshqa.test/v`)], h).delivered.length === 0);
```

## Qachon qo'llamaslik kerak

- **Havolani o'z qurilmangizdan ochmang**, hatto "faqat ko'rish" uchun ham: so'rov yuboruvchiga xatning o'qilganini bildiradi.
- **Autentifikatsiya pass'ini yopish sababi qilmang** va `fail` ni yagona hujum dalili qilmang.
- **Foydalanuvchi pochtasini ortiqcha o'qimang.** Triage uchun kerakli xat va metama'lumot yetarli, butun quti emas.
- **Fayllarni ochiq tahlil xizmatiga yuklamang**, agar qoida taqiqlasa yoki ichida maxfiy ma'lumot bo'lsa.
- **Bloklashni yakun deb bilmang.** Domen oson almashadi; yuborilgan sessiya va qurilmadagi iz alohida tekshiriladi.

## Amalda nima qilish kerak

1. "Phishing haqida xabar berish" tugmasi yoki manzilini joriy qiling, u asl xatni sarlavhalari bilan yetkazsin.
2. Triage shablonida: yuboruvchi (haqiqiy), ulangan IP, autentifikatsiya, havola hosti, biriktirma hashlari, oluvchilar, bosganlar, qaror.
3. Pochta, proxy va DNS loglarini bir vaqt mintaqasida saqlang, aks holda "xatdan keyin bosgan" mantiqi ishlamaydi.
4. CISA tavsiya qilgan asosiy choralarni tekshiring: DMARC `reject`, phishing'ga chidamli MFA (65-dars), makrolarni standart bo'yicha bloklash, xodimlarni o'qitish.
5. Har yopilgan holatdan qoida yangilansin: yangi o'xshash domen, yuboruvchi IP, mavzu shabloni.
6. O'lchov: xabar berishdan qamrov aniqlanguncha va xat olib tashlanguncha o'tgan vaqt.

## Xulosa

- Asl xat saqlanadi, havola va fayl ochilmaydi.
- `Received` pastdan yuqoriga o'qiladi, ishonch faqat o'z serverlaringiz qo'shgan qismda.
- Autentifikatsiya, o'xshash domen, `Reply-To` va havola hosti birga baholanadi.
- Qamrov pochta va proxy logini bog'lab aniqlanadi: kim oldi, kim bosdi.
- Javob xatni o'chirish bilan tugamaydi: akkaunt, sessiya va qurilma ham tekshiriladi.
