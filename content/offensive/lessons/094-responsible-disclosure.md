---
n: 94
slug: responsible-disclosure
title: "Responsible disclosure va bug bounty: jarayon va qoidalar"
summary: "Buyurtma qilinmagan yo'l bilan topilgan yoki tashqaridan kelgan zaiflik xabari: coordinated vulnerability disclosure bosqichlari, ISO/IEC 29147 va 30111 ning bo'linishi, security.txt (RFC 9116), tadqiqotchi va tashkilot majburiyatlari, xabar mazmuni, muddatlar va ularning O'zbekistondagi chegarasi (O'RQ-764 24-modda), bug bounty dasturi qoidalari. Laboratoriyada dastur doirasini tekshirish va security.txt tekshirgichi mashqi."
duration: 50
sources:
  - id: cert-cvd-guide
    note: "CVD ta'rifi va bosqichlari (ISO/IEC 30111 asosida kengaytirilgan): discovery, reporting, validation va prioritization, remediation, public awareness, deployment; rollar: finder, reporter, vendor, coordinator, deployer"
  - id: iso-29147
    note: "Kirish va qamrov qismi (rasmiy preview): zaiflik xabarlarini qabul qilish va tuzatish haqida axborot tarqatish; 30111 bilan birga qo'llash uchun mo'ljallangan"
  - id: iso-30111
    note: "29147 kirish qismi va CERT qo'llanmasidagi havola: xabarlarni tekshirish va tuzatishni ishlab chiqish jarayoni (vulnerability handling)"
  - id: rfc-9116
    note: "security.txt: /.well-known/ yo'li va https, majburiy Contact va Expires maydonlari, Expires uchun bir yildan kam tavsiyasi"
  - id: cs-vuln-disclosure
    note: "Private, full va coordinated disclosure; boshlang'ich xabar tarkibi va shaxsga doir ma'lumotni yashirish; tadqiqotchi bilan muloqot ketma-ketligi; Google Project Zero 90+30 kunlik siyosati misoli"
quiz:
  - q: "ISO/IEC 29147 va 30111 o'rtasidagi bo'linish qanday?"
    options:
      - "29147 pentest o'tkazish usullari haqida, 30111 esa risk reytingi va ball berish haqida"
      - "29147 xabarni qabul qilish va oshkor qilish, 30111 ichki tekshirish va tuzatish haqida"
      - "29147 bug bounty to'lovlari tartibi, 30111 esa davlat organlariga xabar berish haqida"
      - "Bitta standartning eski va yangi nashri: 30111 chiqqach, 29147 o'z kuchini yo'qotgan"
    answer: 1
    explain: "29147 matnining o'zi tekshirish va tuzatish ishlab chiqishni vulnerability handling deb ataydi va uni 30111 ga qoldiradi."
  - q: "security.txt faylida qaysi ikki maydon majburiy (RFC 9116)?"
    options:
      - "`Policy` va `Hiring`"
      - "`Encryption` va `Acknowledgments`"
      - "`Canonical` va `Preferred-Languages`"
      - "`Contact` va `Expires`"
    answer: 3
    explain: "RFC 9116 `Contact` va `Expires` ni majburiy qiladi; `Expires` bir martagina keladi."
  - q: "Kompaniya xabaringizga 60 kun javob bermadi. Siz o'qigan xalqaro siyosatlardan birida 90 kunlik muddat bor. O'zbekistonda nima qilish to'g'ri?"
    options:
      - "90 kunlik xalqaro muddat o'tmaguncha kutib, keyin to'liq texnik tafsilotni e'lon qilish"
      - "Tafsilot bermasdan, ijtimoiy tarmoqda kompaniya nomini aytib, ochiq bosim o'tkazish"
      - "Oshkor qilmaslik: yozma aloqani davom ettirib, yurist bilan ham maslahatlashish"
      - "Zaiflikni o'zingiz ishlatib, jiddiyligini isbotlaydigan dalilni kompaniyaga qayta yuborish"
    answer: 2
    explain: "Project Zero muddati o'sha jamoaning siyosati, O'zbekiston qonuni emas. Ruxsatsiz e'lon 24-moddaga zid kelishi mumkin (kurs talqini)."
  - q: "Bug bounty dasturida doira `*.avtopark.test`. Siz `status.avtopark.test` da xatolik ko'rdingiz va u uchinchi tomon SaaS'ga CNAME qiladi. Nima qilasiz?"
    options:
      - "Passiv kuzatuvdan nariga o'tmay, dastur egasiga xabar berib, doirani aniqlaysiz"
      - "Sinovni davom ettirasiz: `*.avtopark.test` shabloni bu nomni to'liq qamrab oladi"
      - "CNAME ko'rsatgan SaaS provayderini zaiflikni tasdiqlash uchun ruxsatsiz skan qilasiz"
      - "Subdomainni o'z nomingizga olib, egallash mumkinligini amalda isbotlab berasiz"
    answer: 0
    explain: "Nom mijozniki bo'lsa ham tizim provayderniki. Dastur egasi uchinchi tomon nomidan ruxsat bera olmaydi (3-dars)."
  - q: "Boshlang'ich xabarga nima qo'shilmasligi kerak?"
    options:
      - "Zaiflikni takrorlab ko'rish uchun yetarli bo'lgan qadamlar"
      - "Zaiflikning ehtimoliy ta'siri haqidagi qisqa va aniq tavsif"
      - "Mijozlarning real ism va telefon raqamlari tushirilgan jadval"
      - "Bog'lanish usuli va yozishmani shifrlash bo'yicha taklif"
    answer: 2
    explain: "OWASP hisobotdan oldin shaxsga doir ma'lumotni yashirishni aytadi; real yozuvni ko'chirish 278-2 doirasiga ham olib kelishi mumkin."
  - q: "Tadqiqotchi tafsilot berishdan oldin pul talab qildi. Tashkilot uchun oqilona qadam qaysi?"
    options:
      - "Vositachi bug bounty platformasini taklif qilib, xabarni hodisa deb ham baholash"
      - "Tafsilot yo'qolib ketmasligi uchun so'ralgan summani savol bermasdan darhol to'lash"
      - "Pul so'ralgani firibgarlik belgisi deb, javob bermaslik va xabarni hech tekshirmaslik"
      - "Tadqiqotchining infratuzilmasini aniqlab, unga qarshi hujum bilan javob berib, to'xtatish"
    answer: 0
    explain: "OWASP bunday talablar ko'pincha firibgarlik bo'lishini va vositachi platforma himoya berishini aytadi. Xabarni butunlay e'tiborsiz qoldirish ham xavfli."
task:
  title: "security.txt tekshirgichi"
  prompt: |
    `check_txt(text, today)` funksiyasini yozing. U `security.txt` matnini va bugungi sanani (ISO satr) oladi va muammolar ro'yxatini (satrlar massivi) quyidagi tartibda qaytaradi. `#` bilan boshlangan qatorlar va bo'sh qatorlar e'tiborga olinmaydi. Maydon nomi `Nom: qiymat` ko'rinishida, registrga sezgir emas.

    1. `Contact` yo'q bo'lsa: `"contact-yoq"`.
    2. Biror `Contact` qiymati `http://` bilan boshlansa: `"contact-http"`.
    3. `Expires` yo'q bo'lsa: `"expires-yoq"`.
    4. `Expires` bir martadan ko'p bo'lsa: `"expires-takror"`.
    5. Bitta `Expires` bor va sanasi `today` dan oldin yoki teng bo'lsa: `"eskirgan"`.
    6. Bitta `Expires` bor va `today` dan 365 kundan ko'p keyin bo'lsa: `"juda-uzoq"`.

    Bo'sh massiv fayl shu tekshiruvlardan o'tganini bildiradi.
  lang: ts
  starter: |
    function check_txt(text: string, today: string): string[] {
      // TODO: faqat Contact borligi tekshirilmoqda
      const out: string[] = [];
      if (!/^contact:/im.test(text)) out.push("contact-yoq");
      return out;
    }

    console.log(check_txt("Contact: mailto:security@avtopark.test\nExpires: 2027-06-01T00:00:00Z", "2026-12-21T00:00:00Z"));
    console.log(check_txt("Contact: http://avtopark.test/report", "2026-12-21T00:00:00Z"));
  solution: |
    function check_txt(text: string, today: string): string[] {
      const fields = text.split("\n")
        .map((l) => l.trim())
        .filter((l) => l && !l.startsWith("#"))
        .map((l) => {
          const i = l.indexOf(":");
          return [l.slice(0, i).trim().toLowerCase(), l.slice(i + 1).trim()];
        });
      const get = (name: string) => fields.filter((f) => f[0] === name).map((f) => f[1]);
      const contact = get("contact");
      const expires = get("expires");
      const out: string[] = [];
      if (!contact.length) out.push("contact-yoq");
      if (contact.some((c) => c.toLowerCase().startsWith("http://"))) out.push("contact-http");
      if (!expires.length) out.push("expires-yoq");
      if (expires.length > 1) out.push("expires-takror");
      if (expires.length === 1) {
        const days = (Date.parse(expires[0]) - Date.parse(today)) / 86_400_000;
        if (days <= 0) out.push("eskirgan");
        if (days > 365) out.push("juda-uzoq");
      }
      return out;
    }

    console.log(check_txt("Contact: mailto:security@avtopark.test\nExpires: 2027-06-01T00:00:00Z", "2026-12-21T00:00:00Z"));
    console.log(check_txt("Contact: http://avtopark.test/report", "2026-12-21T00:00:00Z"));
  solutionNotes: |
    - `indexOf(":")` faqat birinchi ikki nuqtani ajratgich sifatida oladi: qiymatdagi `mailto:` va `https://` butun qoladi.
    - `Contact` bir nechta bo'lishi mumkin, `Expires` faqat bitta.
    - Bugungi sana argument sifatida beriladi: test va natija vaqtga bog'liq bo'lmaydi.
    - Bu to'liq RFC parseri emas: imzo, `Canonical` va sana formatining qat'iy tekshiruvi yo'q.
  checklist:
    - "Izoh va bo'sh qatorlar o'tkazib yuboriladi"
    - "Contact dagi http:// alohida belgilanadi"
    - "Expires yo'q, takror, eskirgan va juda uzoq holatlari ajratiladi"
    - "Maydon nomi registrga sezgir emas"
---

## Muammo

Dushanba kuni `info@` pochtasiga xat keladi: "Saytingizda boshqa mijozning hisob-fakturasini ochib bo'ladi." Xatni marketing xodimi o'qiydi, spam deb o'ylaydi va o'chiradi. Ikki haftadan keyin yana xat: endi ohang keskinroq, "javob bermasangiz, e'lon qilaman". Rahbar yuristni chaqiradi, dasturchilar esa zaiflik bor-yo'qligini hali tekshirmagan.

Ikkinchi tomondan, siz o'zingiz foydalanadigan xizmatda xatoga duch keldingiz. Kimga yozasiz? Nima qo'shasiz? Qancha kutasiz? E'lon qilsangiz bo'ladimi?

Bu dars pentest buyurtma qilinmagan holat: zaiflik haqidagi axborot tashqaridan keladi yoki tasodifan topiladi. Bu yerda ruxsat va jarayon bo'lmasa, ikkala tomon ham zarar ko'radi: tashkilot zaiflikni ochiq qoldiradi, tadqiqotchi huquqiy xavf ostida qoladi.

## Asosiy g'oya

### Coordinated vulnerability disclosure

CERT/CC qo'llanmasi coordinated vulnerability disclosure (CVD) ni shunday tushuntiradi: zaiflik topganlardan axborot yig'ish, uni manfaatdor tomonlar o'rtasida kelishib ulashish va zaiflik hamda himoya choralarini jamoatchilikka ma'lum qilish jarayoni. Qo'llanma ISO/IEC 30111 asosida kengaytirilgan bosqichlarni beradi:

1. **Discovery**: tadqiqotchi zaiflikni topadi.
2. **Reporting**: xabar vendor'ga yoki vositachi koordinatorga yuboriladi.
3. **Validation va prioritization**: xabar tekshiriladi va boshqalariga nisbatan tartiblanadi.
4. **Remediation**: tuzatish yoki boshqa chora ishlab chiqiladi va sinovdan o'tadi.
5. **Public awareness**: zaiflik va chora ma'lum qilinadi.
6. **Deployment**: chora ishlayotgan tizimlarga qo'llanadi.

Rollar ham ajratiladi: topgan kishi (finder), xabar beruvchi (reporter), vendor, koordinator va deployer (yangilanishni o'rnatadigan tomon). Bir odam bir nechta rolda bo'lishi mumkin.

### Ikki standart

ISO/IEC 29147:2018 vulnerability disclosure tomonini qamraydi: vendor xabarlarni qanday qabul qiladi va tuzatish haqida axborotni qanday tarqatadi. ISO/IEC 30111:2019 esa vulnerability handling: xabarni tekshirish, tuzatishni ishlab chiqish va shunga o'xshash ichki ish. 29147 matni 30111 bilan birga qo'llanishga mo'ljallanganini aytadi. Amaliy xulosa: "security@ manzilimiz bor" birinchisining bir bo'lagi, lekin xabar qabul qilingach kim tekshiradi, qancha vaqtda, kim tuzatadi degan savollar ikkinchisiga tegishli.

### Oshkor qilish modellari

OWASP cheat sheet uch yondashuvni ajratadi. **Private disclosure**: zaiflik faqat tashkilotga aytiladi, e'lon qilish tashkilot qo'lida. **Full disclosure**: tafsilot darhol ochiq e'lon qilinadi; foydalanuvchilar himoyalanishga ulgurmasligi mumkin. **Responsible yoki coordinated disclosure**: avval tashkilotga aytiladi, tuzatishga vaqt beriladi, keyin kelishilgan tafsilot e'lon qilinadi.

## Chuqurroq: xabar, muddat va security.txt

### security.txt

RFC 9116 tashkilot aloqa ma'lumotini standart joyda e'lon qilishi uchun `security.txt` faylini belgilaydi. Web xizmatlarida u `/.well-known/security.txt` yo'lida bo'ladi va `https` orqali olinadi. `Contact` maydoni majburiy; u `mailto:`, `tel:` yoki `https://` URI. `Expires` maydoni ham majburiy va bir marta keladi: shu sanadan keyin ma'lumot eskirgan hisoblanadi. RFC uni bir yildan kam muddatga qo'yishni tavsiya qiladi. Ixtiyoriy maydonlar orasida `Encryption`, `Policy`, `Canonical`, `Preferred-Languages`, `Acknowledgments` va `Hiring` bor.

```text
# Avtopark MChJ xavfsizlik aloqasi
Contact: mailto:security@avtopark.test
Expires: 2027-06-01T00:00:00Z
Policy: https://www.avtopark.test/security-policy
Preferred-Languages: uz, ru, en
```

Fayl ruxsat bermaydi. `security.txt` borligi "bizni sinang" degani emas: u faqat xabarni qayerga yuborishni aytadi. Ruxsat alohida, dastur shartlarida beriladi.

### Xabar mazmuni

OWASP boshlang'ich xabarga zaiflikni tushunish va takrorlash uchun yetarli tafsilot, so'rov va javob yoki boshqa dalil, ta'sir va kerakli havolalarni qo'shishni tavsiya qiladi. Imkon bo'lsa shifrlangan kanal ishlatiladi va **yuborishdan oldin shaxsga doir ma'lumot yashiriladi** (91-dars). Kurs chegarasi bo'yicha dalil "zaiflik borligini ko'rsatadigan minimal kuzatuv" bo'ladi: ishlaydigan exploit yozish yoki real ma'lumot yig'ish kerak emas.

Qo'shimcha foydali band: nimani qildingiz va nimani qilmadingiz (masalan "o'z sinov akkauntim bilan bitta so'rov yubordim, boshqa yozuvlarni ochmadim"), qachon va qaysi manzildan.

### Tashkilot tomonida muloqot

OWASP namunaviy ketma-ketlik: aloqa so'roviga javob va tafsilot yuborish usuli; qabul qilinganini tasdiqlash va triage muddati; kerak bo'lsa aniqlashtirish; zaiflikni tasdiqlash va tuzatish muddati; mukofot yoki e'tirof tafsilotlari. Jimlik eng katta xato: tadqiqotchi xabari qabul qilinganini bilmasa, e'longa o'tishi mumkin.

### Triage: xabarni tekshirish

Tashkilot xabarni uchta savol bilan ajratadi. Birinchisi: bu bizning tizimimizmi (yoki provayderniki)? Ikkinchisi: xatti-harakat haqiqatan takrorlanadimi, qaysi sinov muhitida va qaysi akkaunt bilan? Uchinchisi: allaqachon ishlatilgan belgisi bormi? Takrorlashni o'z jamoangiz ruxsat etilgan muhitda, iloji bo'lsa staging'da bajaradi. Xabar tushunarsiz bo'lsa, rad etish o'rniga aniqlashtiruvchi savol bering.

Natija uch xil bo'ladi: tasdiqlandi (tiket, egasi, muddat), dublikat (oldingi tiketga bog'lanadi va tadqiqotchiga aytiladi) yoki rad etildi (sababi bilan javob). Sababsiz "bu xato emas" javobi tadqiqotchini ochiq e'longa undaydi.

### Muddatlar

Har tashkilot o'z siyosatini qo'yadi. OWASP misol keltirgan Google Project Zero siyosati odatda patch uchun 90 kun beradi, patch chiqsa tafsilot 30 kundan keyin e'lon qilinadi.

Bu o'sha jamoaning siyosati. O'zbekistonda O'RQ-764 ning 24-moddasi aniqlangan zaifliklar haqidagi axborotni himoya choralari ko'rilgandan keyin va kiberxavfsizlik subyektining ruxsati bilan oshkor qilish mumkinligini belgilaydi (2-dars). Kurs talqini: "muddat tugadi, e'lon qilaman" yondashuvi bu matnga zid kelishi mumkin. Shuning uchun oshkor qilish tartibi oldindan yozma kelishiladi va shubha bo'lsa yurist bilan hal qilinadi.

Muddat kelishuvi ikki tomon uchun ham foydali. Tashkilot "tuzatishga qancha vaqt" degan savolga sana bilan javob beradi va kechiksa oldindan aytadi. Tadqiqotchi esa sukutni rozilik deb tushunmaydi: yozma so'rovlarini sanasi bilan saqlaydi va zaxira yo'l sifatida koordinatorga murojaat qiladi.

### Bug bounty dasturi

Bug bounty CVD'ning mukofotli va qoidali shakli. Dastur shartlari tizim egasining ruxsati bo'lib, faqat o'z doirasida ishlaydi (kurs talqini). Yaxshi dasturda quyidagilar yozilgan:

- aniq doira va exclude (domen, ilova, API, uchinchi tomon xizmatlari);
- taqiqlangan usullar (yuklama sinovi, social engineering, boshqa foydalanuvchi ma'lumotiga tegish);
- sinov akkauntlari va ma'lumot qoidasi;
- safe harbor matni (bo'lmasa, himoya deb hisoblamang);
- javob va tuzatish muddatlari, mukofot mezonlari, oshkor qilish qoidasi.

Pentestdan farqi: bounty uzluksiz va ko'p tadqiqotchili, hech kim hamma narsa tekshirilganini kafolatlamaydi (1-dars). Dastur ochishdan oldin tashkilot xabarlarni triage qila olishi va tuzata olishi kerak, aks holda navbat o'sib, ochiq zaiflik haqida tashqarida ko'proq odam biladi.

## Misol: dastur doirasi va xabar triage

Bu yerda nishonga so'rov yubormaymiz, faqat dastur qoidasini va kelgan xabarlardagi manzillarni tekshiramiz. Dastur doirasini laboratoriya engagement'i sifatida yozamiz: `web` amali ruxsat etilgan, pochta serveri chiqarilgan.

```pt run
const lab = pt.lab({ engagement: {
  client: "Avtopark MChJ", tester: "Tadqiqotchi",
  scope: { include: ["avtopark.test", "*.avtopark.test"], exclude: ["mail.avtopark.test"] },
  allow: ["osint", "web"],
} });
for (const t of ["api.avtopark.test", "mail.avtopark.test", "status.avtopark.test"]) {
  const s = lab.eng.inScope(t);
  console.log(t.padEnd(22) + (s.ok ? "doirada" : "TASHQARI: " + s.reason));
}
console.log(lab.eng.tryAuthorize("scan", "api.avtopark.test").reason);
```

```text
api.avtopark.test     doirada
mail.avtopark.test    TASHQARI: mail.avtopark.test exclude'dagi mail.avtopark.test ga mos
status.avtopark.test  TASHQARI: status.avtopark.test -> 203.0.113.80 uchinchi tomonga tegishli (status sahifasi (SaaS provayder, CNAME orqali)); mijozning nomi bo'lsa ham, uni sinash uchun egasining ruxsati kerak
RAD ETILDI (scan api.avtopark.test): "scan" amali RoE'da ruxsat etilmagan (ruxsat: osint, web)
```

`status` uchinchi tomon SaaS'da joylashgan: xabar kelsa, tashkilot uni provayderga o'tkazadi, tadqiqotchi esa uni sinamaydi. Oxirgi qator: dastur web sinovga ruxsat bergan, port skaniga emas. "Doira ichidagi domen" degani "istalgan usul" degani emas.

Xabar qabul qilingach tashkilot uni ichki tiketga aylantiradi. Tiket matnida tadqiqotchi yuborgan ma'lumot ham redaksiya qilinadi.

```pt run
const incoming = "Boshqa mijoz yozuvi ochildi: ism Malika, email m.ergasheva@avtopark.test, tel +998 90 111 22 33, cookie fp_session=9f8a7b6c5d";
const r = pt.report.redactWithStats(incoming);
console.log(r.text);
console.log(JSON.stringify(r.found));
```

```text
Boshqa mijoz yozuvi ochildi: ism Malika, email m***@avtopark.test, tel +998 ** *** ** **, cookie fp_session=[YASHIRILDI]
{"secret":1,"email":1,"phone":1}
```

Email, telefon va sessiya qiymati yashirildi, lekin ism qoldi. Regex hamma narsani topmaydi: triage qiluvchi odam matnni o'zi ham ko'rib chiqadi (91-dars). Sessiya qiymati kelgan bo'lsa, uni bekor qilish kerak, redaksiya yetmaydi.

Ikki blok triage'ning birinchi ikki savoliga javob beradi: xabar bizning doiradagi tizimga tegishlimi va uni ichkarida tarqatishdan oldin nimani yashirish kerak. Uchinchi savol, zaiflik haqiqatan bormi, ruxsat etilgan muhitda alohida tekshiriladi va natijasi tadqiqotchiga sana bilan yoziladi. Tekshiruv uchun tadqiqotchidan qo'shimcha ma'lumot yig'ishni so'ramang: o'z loglaringiz va sinov akkauntlaringiz yetadi.

### Mashq: security.txt tekshirgichi

Tashkilotning `security.txt` faylini tekshiradigan funksiya yozing. Bu himoya tomonidagi ish: CI'da ishga tushirilsa, eskirgan fayl haqida oldindan ogohlantiradi.

```pt run
function check_txt(text: string, today: string): string[] {
  // TODO: faqat Contact borligi tekshirilmoqda
  const out: string[] = [];
  if (!/^contact:/im.test(text)) out.push("contact-yoq");
  return out;
}

console.log(check_txt("Contact: mailto:security@avtopark.test\nExpires: 2027-06-01T00:00:00Z", "2026-12-21T00:00:00Z"));
console.log(check_txt("Contact: http://avtopark.test/report", "2026-12-21T00:00:00Z"));
```

```pt test
const T = "2026-12-21T00:00:00Z";
const r = (s: string) => JSON.stringify(check_txt(s, T));
const c = "Contact: mailto:security@avtopark.test\n";
check("to'g'ri fayl muammosiz", () => r("# izoh\n\n" + c + "Expires: 2027-06-01T00:00:00Z") === "[]");
check("Contact yo'q va Expires yo'q", () => r("Policy: https://avtopark.test/p") === '["contact-yoq","expires-yoq"]');
check("http Contact belgilanadi", () => r("CONTACT: http://avtopark.test/x\nExpires: 2027-01-01T00:00:00Z") === '["contact-http"]');
check("eskirgan sana", () => r(c + "Expires: 2026-12-01T00:00:00Z") === '["eskirgan"]');
check("juda uzoq muddat", () => r(c + "Expires: 2029-01-01T00:00:00Z") === '["juda-uzoq"]');
check("takroriy Expires", () => r(c + "Expires: 2027-01-01T00:00:00Z\nExpires: 2027-02-01T00:00:00Z") === '["expires-takror"]');
```

## Qachon qo'llamaslik kerak

**Disclosure siyosati sinash ruxsati emas.** Ochiq dastur yoki yozma ruxsat bo'lmasa, "xabar beraman" niyati faol sinovni qonuniy qilmaydi. Tasodifan ko'rgan narsangizni chuqurlashtirmang.

**Isbot uchun ma'lumot yig'mang.** Bitta o'zingizning sinov yozuvingiz yoki maydon nomlari yetadi. Boshqalar yozuvini saqlash 278-2 dagi nusxa ko'chirish oqibatiga olib kelishi mumkin (kurs talqini).

**Mukofotni shart qilib tafsilotni ushlab turmang.** Bu tovlamachilik ko'rinishida bo'lishi mumkin.

**Xavfli holatda oddiy navbatda kutmang.** Ekspluatatsiya allaqachon kuzatilayotgan bo'lsa, bu hodisa: tashkilot incident response jarayonini ishga tushiradi va O'RQ-764 16-moddasi bo'yicha xabar majburiyatini ko'radi.

**Koordinatorni tashlab ketmang.** Zaiflik ko'p vendor yoki komponentga tegsa, bitta kompaniyaga yozish yetmaydi; vositachi koordinatorlar (masalan CERT/CC, CISA) shu uchun mavjud. MAI obyektlari bo'yicha tartib alohida (2-dars).

## Himoyachi nuqtai nazaridan

Tashkilot uchun minimal tayyorlik ro'yxati:

- `security.txt` va `security@` manzili, uni kim o'qishi aniq (kamida ikki kishi);
- qabul tasdig'i va triage muddati yozilgan qisqa siyosat;
- xabarni hodisa jarayoniga ulash: ochiq ekspluatatsiya belgisi bo'lsa darhol;
- tiketda dalilga cheklangan kirish va redaksiya;
- tadqiqotchi manzilidan kelgan so'rovlarni loglardan qidirish, lekin uni jazolash sifatida emas, ta'sirni baholash uchun;
- tuzatishdan keyin retest va kelishilgan e'lon (93-dars).

`security.txt` muddati tugashini kuzatish uchun yuqoridagi tekshirgichni CI yoki monitoringga ulang. Xabar qutisiga yuborilgan sinov xati ham foydali: xat kimga yetib boradi va qancha vaqtda javob keladi.

## Xulosa

- CVD: topish, xabar, tekshirish, tuzatish, ma'lum qilish va joriy etish; 29147 qabul va oshkor qilish, 30111 ichki ishlov.
- `security.txt` (`Contact`, `Expires`) xabar yo'lini beradi, ruxsat bermaydi.
- Xabar minimal dalil, ta'sir va aloqa bilan yuboriladi; shaxsga doir ma'lumot va sirlar yashiriladi.
- Xalqaro muddatlar o'sha tashkilotlar siyosati; O'zbekistonda 24-modda ruxsatni nazarda tutadi.
- Bug bounty ruxsati faqat e'lon qilingan doira va usullarda ishlaydi.
- Keyingi darsda pentest bozori: standartlar, sertifikatlar va karyera.
