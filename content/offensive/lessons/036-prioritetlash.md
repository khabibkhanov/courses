---
n: 36
slug: prioritetlash
title: "Prioritetlash: biznes ta'siri, aktiv qiymati va hujum yo'li"
summary: "CVSS og'irligidan qarorga: tahdid (KEV, EPSS), ekspozitsiya, aktiv qiymati, biznes ta'siri va hujum yo'li. CVSS 4.0 environmental metrikalari, OWASP Risk Rating, SSVC qarorlari va BOD 26-04 o'zgaruvchilari. Laboratoriyada kurs formulasi bilan tartiblash, sezgirlik tahlili, yetib borish tekshiruvi va qaror daraxti mashqi."
duration: 60
sources:
  - id: ssvc
    note: "CISA SSVC qarorlari Track, Track*, Attend, Act va besh qaror nuqtasi"
  - id: cisa-bod-26-04
    note: "To'rt o'zgaruvchi: aktiv ochiqligi, KEV, avtomatlashtirish, texnik ta'sir; eng shoshilinch holat 3 kun va forensic triage"
  - id: epss
    note: "EPSS: CVE'ning keyingi 30 kunda ekspluatatsiya qilinish ehtimoli, 0 dan 1 gacha"
  - id: kev
    note: "KEV: ekspluatatsiya qilingani tasdiqlangan zaifliklar katalogi"
  - id: owasp-risk-rating
    note: "Risk = Likelihood x Impact, omil guruhlari, 0-9 shkala va og'irlik matritsasi, biznes ta'siri ustunligi"
  - id: cvss4
    note: "CVSS-B, BT, BE, BTE nomlanishi; environmental talablar CR, IR, AR; base ball risk emas; supplemental metrikalar ballni o'zgartirmaydi"
quiz:
  - q: "A topilma: CVSS 9.8, ichki izolyatsiyalangan test serveri, KEV'da yo'q. B topilma: CVSS 7.5, internetga qaragan VPN, KEV'da. Qaysi biri oldin?"
    options:
      - "A: CVSS 9.8 xavf darajasining o'zi, ekspozitsiya uni o'zgartirmaydi"
      - "B: faol ekspluatatsiya va internetga ochiqlik real xavfni oshiradi"
      - "Ikkalasi teng: critical va high bir xil muddatda, tartibsiz tuzatiladi"
      - "Ko'proq host'da uchragani: tartibni faqat zaif host'lar soni belgilaydi"
    answer: 1
    explain: "CVSS base balli zaiflikning ichki og'irligi. KEV va ekspozitsiya tahdid va yetib borishni ko'rsatadi."
  - q: "EPSS 0.02 bo'lgan CVE KEV katalogida bor. Nima qilinadi?"
    options:
      - "Past EPSS sababli tuzatish keyingi rejali yangilanishgacha kechiktiriladi"
      - "KEV va EPSS zid kelgani uchun ikkala signal ham e'tibordan chiqariladi"
      - "KEV ustun: ekspluatatsiya tasdiqlangan, EPSS esa faqat bashorat"
      - "Ikki signalning o'rtachasi olinib, o'rta prioritet bilan navbatga qo'yiladi"
    answer: 2
    explain: "Ular turli narsani o'lchaydi. FIRST ham faol ekspluatatsiya dalili EPSS'dan ustun turishini aytadi."
  - q: "`CR:H/IR:H/AR:H` qo'shilganda CVSS ballga nima bo'ladi?"
    options:
      - "Aktiv talablari hisobga olinib, muhitga bog'liq CVSS-BE bali hisoblanadi"
      - "Ball o'zgarmaydi: bular faqat ma'lumot beradigan supplemental metrikalar"
      - "Ball EPSS kabi ehtimollikka aylanadi va keyingi 30 kunlik bashoratni beradi"
      - "Ball har doim 10.0 bo'ladi, chunki uchala talab ham eng yuqori qiymatda"
    answer: 0
    explain: "CR, IR, AR environmental metrikalar. Ular ballni o'zgartirishi mumkin, supplemental metrikalar esa yo'q."
  - q: "Ikki o'rtacha topilma birgalikda internetdan baza serverigacha yo'l ochadi. Har birining bali past. To'g'ri yondashuv?"
    options:
      - "Har birini alohida baholab, ikkalasini ham past prioritetli navbatda qoldirish"
      - "Ikki topilma ballini qo'shib, yig'indi 10 dan oshsa, uni kritik deb yozish"
      - "Zanjirni e'tiborsiz qoldirib, faqat yuqori balli topilmalarni tuzatish"
      - "Zanjirni tavsiflab, uni eng arzon uzadigan topilma prioritetini ko'tarish"
    answer: 3
    explain: "Ball bitta zaiflikni baholaydi, yo'lni emas. Ballarni qo'shish ma'nosiz; zanjir alohida dalil bilan yoziladi."
  - q: "Kurs formulasi `P` ni mijozga qanday taqdim etasiz?"
    options:
      - "Xalqaro standart sifatida: shunda mijoz vaznlar haqida bahslashmaydi"
      - "O'z modelimiz sifatida: omil, vazn va taxminlari ochiq yozilgan"
      - "Faqat yakuniy son sifatida: omil va vaznlar mijozni chalg'itishi mumkin"
      - "EPSS o'rnini bosuvchi ko'rsatkich sifatida: ekspluatatsiya ehtimolini beradi"
    answer: 1
    explain: "Formula standart emas. Mijoz vazn va taxminni ko'rsa, o'z sharoitiga moslaydi va natijani tekshira oladi."
  - q: "Mijoz: \"Bu server muhim emas\". Aktiv qiymatini kim belgilaydi?"
    options:
      - "Pentester o'z fikri bilan: texnik tahlil qilgan odam ahamiyatni yaxshi biladi"
      - "Skaner: ochiq portlar va o'rnatilgan paketlar sonidan qiymatni hisoblab beradi"
      - "Tizim va biznes egasi; pentester bahoni dalil bilan tekshirishga yordam beradi"
      - "CVSS balli: undagi eng yuqori ball aktiv qiymatini avtomatik belgilaydi"
    answer: 2
    explain: "Biznes ahamiyatini egasi biladi. Pentester egasi bilmagan faktlarni (masalan, serverdan bazaga yo'l) qo'shadi."
task:
  title: "Prioritet darajasini aniqlash"
  prompt: |
    `tier(f)` funksiyasini yozing. Bu kurs uchun soddalashtirilgan qaror daraxti, standart emas. Qoidalar tartib bilan:
    - `darhol`: KEV va (internetga ochiq yoki hujum yo'lida)
    - `tez`: KEV (qolgan holat)
    - `tez`: internetga ochiq, avtomatlashtiriladigan va ta'sir `total`
    - `tez`: hujum yo'lida va aktiv qiymati 4 yoki undan yuqori
    - `reja`: qolgan holat
  lang: ts
  starter: |
    type F = { id: string; kev: boolean; exposed: boolean; automatable: boolean; impact: "total" | "partial"; onPath: boolean; asset: number };

    function tier(f: F): "darhol" | "tez" | "reja" {
      // TODO: kurs qoidalari (prompt)
      return f.kev ? "darhol" : "reja";
    }

    console.log(tier({ id: "a", kev: true, exposed: false, automatable: false, impact: "partial", onPath: false, asset: 2 }));
  solution: |
    type F = { id: string; kev: boolean; exposed: boolean; automatable: boolean; impact: "total" | "partial"; onPath: boolean; asset: number };

    function tier(f: F): "darhol" | "tez" | "reja" {
      if (f.kev && (f.exposed || f.onPath)) return "darhol";
      if (f.kev) return "tez";
      if (f.exposed && f.automatable && f.impact === "total") return "tez";
      if (f.onPath && f.asset >= 4) return "tez";
      return "reja";
    }

    console.log(tier({ id: "a", kev: true, exposed: false, automatable: false, impact: "partial", onPath: false, asset: 2 }));
  solutionNotes: |
    - Daraxt ball yig'maydi: har shoxni mijozga so'z bilan tushuntirish mumkin.
    - KEV hech qachon `reja` ga tushmaydi.
    - Aktiv qiymati yakka o'zi prioritetni ko'tarmaydi, yo'l bilan birga ko'taradi.
    - Real siyosatda muddat, istisno va noma'lum qiymatlar ham belgilanadi.
  checklist:
    - "KEV va ochiqlik yoki yo'l birga darhol"
    - "avtomatlashtiriladigan ochiq total ta'sir tez"
    - "yo'ldagi muhim aktiv tez"
    - "qolgani reja"
---

## Muammo

Avtopark'ning IT bo'limida ikki kishi bor, hisobotda esa o'ndan ortiq topilma. Hammasini bir haftada tuzatib bo'lmaydi. Rahbar bitta savol beradi: "Nimadan boshlaymiz va nega?"

"CVSS bo'yicha yuqoridan pastga" degan javob oson, lekin ko'p noto'g'ri tartib beradi. Izolyatsiyalangan serverdagi 9.8 lik zaiflik internetga qaragan qurilmadagi faol ishlatilayotgan 7.5 lik zaiflikdan oldin turib qoladi. Parolsiz kesh ballsiz bo'lgani uchun ro'yxat oxiriga tushadi. Ikki "o'rtacha" topilma birga bazaga yo'l ochishi esa hech qaysi qatorda ko'rinmaydi.

## Asosiy g'oya

Prioritet - bitta son emas, qaror. U to'rt savolga javob beradi:

1. **Og'irlik**: zaiflik ishlatilsa texnik jihatdan nima bo'ladi? (CVSS)
2. **Tahdid**: kimdir uni hozir ishlatyaptimi yoki yaqinda ishlatadimi? (KEV, EPSS)
3. **Yetib borish**: hujumchi unga qayerdan yeta oladi? (ekspozitsiya, hujum yo'li)
4. **Ahamiyat**: shu aktiv ishdan chiqsa yoki ma'lumot ketsa biznes nima yo'qotadi? (aktiv qiymati, biznes ta'siri)

CVSS spetsifikatsiyasining o'zi ogohlantiradi: base ball zaiflikning ichki og'irligi, risk emas. Riskka yaqinlashish uchun iste'molchi threat va environmental qiymatlarni qo'shishi kerak. EPSS keyingi 30 kundagi ekspluatatsiya ehtimolini beradi va ta'sirni ham, sizning muhitingizni ham bilmaydi. KEV esa faktni qayd qiladi: ekspluatatsiya bo'lgani tasdiqlangan (31-dars).

**Aktiv qiymati** - tashkilot uchun tizim va undagi ma'lumotning ahamiyati. Uni biznes egasi belgilaydi: GPS telemetriyasi to'xtasa dispetcherlik ishlamaydi, test paneli to'xtasa hech kim sezmaydi. Lekin test paneli ichki tarmoqqa ulangan bo'lsa, uning haqiqiy ahamiyati egasi o'ylaganidan yuqori.

**Hujum yo'li** (attack path) - hujumchi bir holatdan ikkinchisiga o'tadigan topilma va ulanishlar zanjiri: internetga qaragan qurilma, undan DMZ, undan baza. Yo'ldagi har bir bo'g'in zanjirni uzish imkoni.

## Chuqurroq: to'rt yondashuv

### CVSS environmental

CVSS 4.0 da natija ishlatilgan metrikalarga qarab CVSS-B, CVSS-BT, CVSS-BE yoki CVSS-BTE deb nomlanadi. Environmental guruhida `CR`, `IR`, `AR` aktiv uchun maxfiylik, yaxlitlik va mavjudlik talabini belgilaydi, `M` bilan boshlanadigan metrikalar esa base qiymatlarni muhitga moslab almashtiradi (30-dars). Supplemental metrikalar (masalan `Automatable`, `Value Density`) qo'shimcha kontekst beradi, ballni o'zgartirmaydi. Ball e'lon qilganda nomlanishni yozing: "8.0" o'quvchiga uning qaysi muhit uchun hisoblanganini aytmaydi.

### OWASP Risk Rating

OWASP usuli risk = ehtimollik x ta'sir degan modeldan boshlaydi. Ehtimollik tahdid agenti va zaiflik omillaridan, ta'sir texnik va biznes omillaridan 0-9 shkalada o'rtacha hisoblanadi. 3 dan past - past, 3 dan 6 gacha - o'rta, 6 va undan yuqori - yuqori; ikkalasi matritsada kesishib, natija Note dan Critical gacha chiqadi. Biznes ta'siri ma'lum bo'lsa, u texnik ta'sirdan ustun olinadi. Usulning kuchi - CVE'siz topilmalarga ham qo'llanadi. Zaif joyi - omillarni baholash sub'ektiv, shuning uchun baholarni asoslab yozing.

### SSVC

**SSVC** (Stakeholder-Specific Vulnerability Categorization) ball emas, qaror daraxti. CISA varianti to'rt qarordan birini beradi: Track (standart muddatda), Track* (standart muddatda, o'zgarishni yaqindan kuzatib), Attend (rahbariyat darajasida ko'rib, standartdan tezroq), Act (eng tez, rahbarlar ishtirokida). Qaror nuqtalari: ekspluatatsiya holati, texnik ta'sir, avtomatlashtirish mumkinligi, missiyadagi o'rni (mission prevalence) va jamiyat farovonligiga ta'sir. Daraxtning afzalligi: har qarorni yo'l bo'ylab so'z bilan tushuntirish mumkin.

### BOD 26-04

CISA BOD 26-04 (AQSh federal fuqarolik idoralari uchun) SSVC g'oyasiga tayanib to'rt o'zgaruvchini ishlatadi: aktiv internetga ochiqmi, CVE KEV'dami, ekspluatatsiya avtomatlashtiriladimi, texnik ta'sir qisman yoki to'liq boshqaruvmi. Eng shoshilinch holatda 3 kun va forensic triage, eng past holatda navbatdagi tizim yangilanishi (34-dars). E'tibor bering: CVSS ball bu o'zgaruvchilar qatorida yo'q.

### Qaysi usulni tanlash

To'rtala yondashuv bir-birini inkor qilmaydi. CVSS zaiflikni umumiy tilda tasvirlaydi va vositalar uni tayyor beradi, shuning uchun u har topilmada turadi. OWASP usuli CVE'siz, ilova mantiqiga oid topilmalarni baholashda qulay. SSVC va BOD uslubidagi daraxtlar ko'p sonli CVE'ni tez saralash uchun mos, chunki har shoxda ha yoki yo'q savoli turadi. Mijozda amaldagi risk matritsasi bo'lsa, yangi shkala o'ylab topmang: natijani uning shkalasiga o'tkazing va moslashtirish qoidasini hisobotga yozing. Eng yomon variant - bitta hisobotda topilmalarni turli usullar bilan baholab, ularni bitta ustunda solishtirish: "High" so'zi har birida boshqa ma'noda keladi.

### Hujum yo'li qanday o'zgartiradi

Ball har bir zaiflikni alohida baholaydi. Yo'l tahlilida savol boshqacha: qaysi bitta tuzatish eng ko'p yo'lni uzadi? Avtopark'da DMZ'dan bazaga kirish qoidasini toraytirish bitta konfiguratsiya o'zgarishi, lekin u internetga qaragan har qanday DMZ topilmasining oqibatini kamaytiradi. Zanjirni hisobotda alohida bo'lim sifatida yozing: har bo'g'in uchun dalil, qaysi bo'g'in faraz (tasdiqlanmagan) ekani va eng arzon uzish nuqtasi. Tasdiqlanmagan bo'g'inni fakt qilib ko'rsatmang.

### Qarorni yozib qo'yish

Prioritetlash natijasini keyinroq himoya qila olish uchun har qaror bilan birga kirish qiymatlarini saqlang: CVSS vektori va nomlanishi, KEV holati va katalog sanasi, EPSS qiymati va olingan sana, ekspozitsiya qayerdan o'lchangani, aktiv qiymatini kim va qachon aytgani. Uch oydan keyin "nega bu topilma kechiktirilgan edi?" degan savolga javob shu yozuvda bo'ladi. Kiritilgan qiymat o'zgarsa, masalan CVE KEV'ga qo'shilsa, qaror qayta ko'riladi va eski qaror o'chirilmaydi, yangisi yonida turadi.

Ikki keng tarqalgan xatodan ehtiyot bo'ling. Birinchisi, noma'lum qiymatni past deb hisoblash: EPSS qo'yilmagan yoki aktiv egasi javob bermagan topilma "past" emas, "baholanmagan". Ikkinchisi, hamma narsani "darhol" deb belgilash. Agar ro'yxatning yarmi eng shoshilinch guruhda bo'lsa, guruh hech narsani ajratmaydi va jamoa o'z tartibini o'zi tuzishga majbur bo'ladi. Guruh hajmi jamoaning haqiqiy sig'imiga mos kelishi kerak, sig'im yetmasa buni rahbarga alohida xavf sifatida ayting.

## Misol: laboratoriyada tartiblash

> **Ta'lim maqsadida.** Prioritetlash uchun zaiflik skani va yetib borish tekshiruvi faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda ularni faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

### Kurs formulasi

Laboratoriyaning `lab.vuln.prioritize` funksiyasi kursning o'z modeli, standart emas:

```text
P = 100 * (0.35*CVSS/10 + 0.35*tahdid + 0.15*ekspozitsiya + 0.15*aktiv/5)
tahdid = KEV bo'lsa 1, aks holda EPSS; EPSS yo'q bo'lsa 0.1 deb faraz qilinadi
ekspozitsiya = internet 1, ichki 0.4; aktiv berilmasa 3
```

CVSS balli yo'q konfiguratsiya topilmasiga model og'irlik darajasidan son beradi.

```pt run
const lab = pt.lab();
const found = lab.vuln.scan("10.20.0.0/16", { auth: true }).findings;
const byCvss = [...found].filter((f) => f.cvss).sort((a, b) => b.cvss.score - a.cvss.score);
console.log("CVSS:", byCvss.slice(0, 4).map((f) => f.id).join(" | "));
const pr = lab.vuln.prioritize(found, { assetValue: { vpn: 5, db01: 5, "dev-panel": 2 } });
pt.table(pr.rows.slice(0, 6).map((r) => ({ id: r.id, P: r.P, cvss: r.cvss, kev: r.kev, exposure: r.exposure })));
```

```text
CVSS: CVE-2025-32463@app01 | LAB-2026-0001@vpn:443 | LAB-2026-0002@dev-panel:8443 | CVE-2024-10979@db01:5432
 id                                | P  | cvss | kev   | exposure
-----------------------------------+----+------+-------+----------
 LAB-2026-0001@vpn:443             | 97 | 9.2  | true  | internet
 CVE-2025-32463@app01              | 83 | 9.3  | true  | internal
 LAB-2026-0002@dev-panel:8443      | 56 | 9.2  | false | internet
 CVE-2024-10979@db01:5432          | 55 | 8.8  | false | internal
 MISCONF-REDIS-NOAUTH@cache01:6379 | 47 | 8    | false | internal
 MISCONF-DIRLISTING@www:443        | 47 | 5.5  | false | internet
```

CVSS tartibida `sudo` birinchi: ball eng yuqori. Formulada VPN oldinga o'tadi, chunki u internetga qaragan, KEV belgisi bor (o'quv dunyosida) va aktiv qiymati 5. `sudo` ham yuqorida qoladi: u real KEV'da, lekin lokal va ichki. `db01` PostgreSQL balli yuqori bo'lsa ham pastroq: tahdid qiymati noma'lum va farazga tayanadi.

### Sezgirlik tahlili

Model qanchalik farazga tayanganini tekshirish kerak: kiritilgan qiymatni o'zgartirib, tartib o'zgarishini ko'ring.

```pt run
const lab = pt.lab();
const found = lab.vuln.scan("10.20.0.0/16", { auth: true }).findings;
for (const v of [1, 3, 5]) {
  const rows = lab.vuln.prioritize(found, { assetValue: { db01: v } }).rows;
  const i = rows.findIndex((r) => r.id === "CVE-2024-10979@db01:5432");
  console.log(`db01 qiymati ${v}: o'rni ${i + 1}, P=${rows[i].P}`);
}
```

```text
db01 qiymati 1: o'rni 8, P=43
db01 qiymati 3: o'rni 4, P=49
db01 qiymati 5: o'rni 4, P=55
```

Faqat aktiv qiymati o'zgardi, o'rin esa siljidi. Shuning uchun bu qiymatni taxmin qilmang: egasidan so'rang va hisobotda kim aytganini yozing.

### CVSS environmental

```pt run
const lab = pt.lab();
const v = lab.vuln.advisory("CVE-2024-10979").cvss;
for (const [name, extra] of [["base", ""], ["muhim baza", "/CR:H/IR:H/AR:H/MAV:A"], ["test baza", "/CR:L/IR:L/AR:L/MAV:A"]]) {
  console.log(name, pt.cvss.score(v + extra).score);
}
```

```text
base 8.8
muhim baza 8
test baza 6.1
```

`MAV:A` bazaga faqat qo'shni tarmoqdan yetilishini bildiradi. Talablar yuqori bo'lsa ham ball base'dan past (8.0), chunki `MAV:A` uni tushiradi; talablar past bo'lsa 6.1 gacha tushadi. Bu 3.1 vektori va environmental metrikalar: zaiflik o'zgarmadi, muhit bahosi o'zgardi. Har o'zgarishni dalil bilan asoslang, aks holda environmental metrika ballni "kerakli" songacha tushirish vositasiga aylanadi.

### Yo'lni o'lchash

```pt run
const lab = pt.lab();
for (const [h, port] of [["db01", 5432], ["cache01", 6379]] as const) {
  console.log(h, "internet:", lab.net.from("internet").probe(h, port).state, "| dmz:", lab.net.from("dmz").probe(h, port).state);
}
console.log("telemetriya manbalari:", [...new Set(lab.eng.telemetry.map((e) => e.source))].join(","));
```

```text
db01 internet: filtered | dmz: open
cache01 internet: filtered | dmz: open
telemetriya manbalari: fw
```

Internetdan ikkalasi ham yopiq, DMZ'dan ochiq. VPN va dev panel DMZ'da, ya'ni ulardagi topilma faqat o'sha qurilma bilan tugamaydi. Bu yo'lning birinchi bo'g'ini tasdiqlanmagan faraz bo'lib qoladi (qurilma buzilmagan), ikkinchisi esa o'lchangan fakt. Hisobotda shunday ajrating. Probe'lar firewall logida iz qoldirgan.

### Mashq: qaror daraxti

```pt run
type F = { id: string; kev: boolean; exposed: boolean; automatable: boolean; impact: "total" | "partial"; onPath: boolean; asset: number };

function tier(f: F): "darhol" | "tez" | "reja" {
  // TODO: kurs qoidalari (prompt)
  return f.kev ? "darhol" : "reja";
}

console.log(tier({ id: "a", kev: true, exposed: false, automatable: false, impact: "partial", onPath: false, asset: 2 }));
```

```pt test
const f: F = { id: "x", kev: false, exposed: false, automatable: false, impact: "partial", onPath: false, asset: 3 };
check("KEV va internet: darhol", () => tier({ ...f, kev: true, exposed: true }) === "darhol");
check("KEV va yo'lda: darhol", () => tier({ ...f, kev: true, onPath: true }) === "darhol");
check("ichki, yo'lsiz KEV: tez", () => tier({ ...f, kev: true }) === "tez");
check("ochiq, avtomatlashtiriladigan, total: tez", () => tier({ ...f, exposed: true, automatable: true, impact: "total" }) === "tez" && tier({ ...f, exposed: true, automatable: true }) === "reja");
check("yo'ldagi muhim aktiv: tez", () => tier({ ...f, onPath: true, asset: 4 }) === "tez" && tier({ ...f, onPath: true }) === "reja");
check("faqat muhim aktiv yetmaydi", () => tier({ ...f, asset: 5 }) === "reja");
```

### Avtopark uchun xulosa qanday yoziladi

Laboratoriya natijasini rahbarga uch guruhda berish mumkin. Birinchi guruh: VPN qurilmasi, chunki u internetga qaragan va faol ishlatilayotgan deb belgilangan; yangilashdan keyin sessiya va parollar almashtiriladi. Ikkinchi guruh: DMZ'dan bazaga yo'lni toraytirish va `app01` dagi `sudo` yangilanishi, chunki birinchisi ko'p topilmaning oqibatini kamaytiradi, ikkinchisi KEV'da turgan lokal zaiflik. Uchinchi guruh: qolgan konfiguratsiya tuzatishlari va navbatdagi texnik xizmat oynasiga qoladigan yangilanishlar. Har bandda egasi va muddati turadi. Bu taqsimot laboratoriya modeliga tayanadi; real mijozda aktiv qiymati va yo'llar boshqacha bo'lishi mumkin.

Mashqdagi daraxt ataylab kichik. Uni kengaytirsangiz, har yangi shox uchun qaysi ma'lumot kerakligini va u qayerdan olinishini yozing: ma'lumoti yo'q shox amalda taxminga aylanadi.

Prioritet yozilgandan keyin uni mijoz bilan birga ko'rib chiqing. Administrator sizga ko'rinmagan cheklovni (qurilma allaqachon almashtirilishi rejalashtirilgan), biznes egasi esa ko'rinmagan ahamiyatni (hisobot oyi yopilayotgan serverni to'xtatib bo'lmaydi) aytishi mumkin. Bunday ma'lumot tartibni o'zgartirishi tabiiy. Faqat o'zgarish sababi va uni kim aytgani yozilsin, dalillar esa o'zgarmaydi: muzokara prioritetga tegishli, topilma faktiga emas.

## Qachon qo'llamaslik kerak

- Formulani aniqlik deb ko'rsatmang: 55 va 49 orasidagi farq ma'noli emas. Guruhlar (darhol, tez, reja) halolroq.
- EPSS qiymatini eskirgan hisobotdan ko'chirmang: u har kuni yangilanadi. Sanasini yozing.
- Aktiv qiymati noma'lum bo'lsa, o'rtacha qiymat qo'yib jim qolmang: farazni ko'rsating.
- Past prioritet "tuzatmaslik" emas. Muddat va egasi baribir bo'ladi.
- Biznes ta'sirini o'zingizdan to'qimang (pul miqdori, jarima). Egasidan olingan yoki hujjatlangan faktni yozing.

## Himoyachi nuqtai nazaridan

Prioritetlash doimiy jarayon: yangi KEV yozuvi, EPSS sakrashi, firewall o'zgarishi yoki yangi aktiv tartibni o'zgartiradi. Mijozga tavsiya: qaror qoidasini yozib qo'yish, kirish qiymatlarini (ekspozitsiya, aktiv egasi va qiymati) inventarda saqlash va KEV katalogi yangilanishini kuzatish. O'lchov: "darhol" guruhidagi topilmalar necha kunda yopildi, qaysilari qaytadan ochildi.

Hisobot jadvalida har topilma uchun prioritetdan tashqari uning sababi bir jumlada tursin: "internetga qaragan, KEV'da, VPN barcha xodimlar uchun". Sababsiz son bahsga, sababli qaror ishga olib keladi.

Aniqlash tomoni prioritetga ham ta'sir qiladi. Tuzatish kechikadigan topilma uchun SOC alohida qoida yozishi mumkin: o'sha aktivga kutilmagan manbadan ulanish, xizmat hisobining odatdan tashqari kirishi, DMZ'dan baza portiga yangi manba. Bunday kuzatuv prioritetni "bekor" qilmaydi, lekin oraliq davrdagi xavfni ko'rinadigan qiladi. Qoida yozilgan bo'lsa, uni sinash ham rejaga kiradi: ishlamaydigan signal yo'q signal bilan teng.

## Xulosa

- CVSS og'irlikni o'lchaydi; tahdid, yetib borish va aktiv ahamiyati alohida kiritiladi.
- KEV fakt, EPSS bashorat; ikkalasi ham ta'sirni bilmaydi.
- Kurs formulasi standart emas: vazn va farazlarni ochiq yozing, sezgirligini tekshiring.
- Hujum yo'lida eng arzon uzish nuqtasini toping, tasdiqlanmagan bo'g'inni ajrating.
- Har prioritetning so'z bilan aytiladigan sababi bo'lsin; SSVC kabi daraxt shuni beradi.
