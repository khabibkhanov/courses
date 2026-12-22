---
n: 89
slug: playbook-akkaunt
title: "Playbook: akkaunt buzilishi"
summary: "Buzilgan akkauntda qaysi qadam qaysi qadamdan oldin bajariladi: dalilni saqlash, akkauntni o'chirish, sessiya va tokenlarni bekor qilish, parol, MFA, OAuth ruxsatlari va pochta qoidalari. Nega parol almashtirishning o'zi yetmaydi. Laboratoriyada sintetik BEC izidan tozalash ro'yxati yig'iladi va playbook tartibi tekshiriladi."
duration: 50
sources:
  - id: cisa-playbooks
    note: "Incident Response Playbook: containment, dalil uchun nusxa olish, buzilgan akkauntlar parolini almashtirish"
  - id: ms-ir-token
    note: "Token theft playbook: akkauntni o'chirish, tokenlarni bekor qilish, parol, qo'shilgan credential va qurilmalar, pochta qoidalari"
  - id: entra-revoke
    note: "Favqulodda kirishni bekor qilish: access va refresh token, ilova o'z sessiya tokeni, on-premises parolni ikki marta almashtirish"
  - id: attack-t1078
    note: "Valid Accounts: haqiqiy credential bilan kirish va uning ta'siri"
quiz:
  - q: "Tahlilchi buzilgan akkauntning parolini almashtirdi va kartani yopdi. Keyin hujumchi manzilidan yana pochta o'qilgani ko'rindi. Eng ehtimolli sabab?"
    options:
      - "Yangi parol hali barcha serverlarga tarqalmagan, biroz kutish kifoya"
      - "Oldin berilgan sessiya yoki token bekor qilinmagan, u hali amalda"
      - "SIEM log'ni kechikib olgan: o'qish parol almashtirilishidan oldingi"
      - "Hujumchi yangi parolni topgan: eski sessiya parolsiz ishlamaydi"
    answer: 1
    explain: "Parol keyingi kirishlarga ta'sir qiladi. Berilgan refresh yoki sessiya tokeni alohida bekor qilinadi, access token esa odatda muddatigacha yaroqli."
  - q: "Buzilgan akkauntda hujumchi yaratgan pochta qoidasi bor. Nega uni o'chirishdan oldin nusxasini saqlash kerak?"
    options:
      - "Qoidani oddiy o'chirib bo'lmaydi, avval nusxa olib pochta qayta yaratiladi"
      - "Nusxa buzilgan akkauntning parolini tiklash uchun kerak bo'ladi"
      - "Qoidaning shartlari va manzili ta'sirlangan xatlarni ko'rsatib beradi"
      - "Qonun har qanday o'chirishdan oldin yozma ruxsat talab qiladi"
    answer: 2
    explain: "Qoida hujumchining maqsadi va ta'sir doirasi haqida dalil. Avval eksport, keyin o'chirish."
  - q: "Access token bir soatlik. Siz hozir refresh tokenni bekor qildingiz. Nimani va'da qila olasiz?"
    options:
      - "Yangilash to'xtaydi, joriy access token muddatigacha qolishi mumkin"
      - "Barcha ilovalardagi kirish, shu jumladan access token, shu zahoti to'xtaydi"
      - "Parol ham almashtirilmaguncha refresh token yangi access token olishda davom etadi"
      - "Access token ham bekor bo'ladi, faqat ilova sessiyasi ertasi kungacha yashaydi"
    answer: 0
    explain: "Refresh token bekor qilinsa yangilash to'xtaydi. Davomiy tekshiruv (CAE) qo'llaydigan resurslar tezroq rad etadi, qolganlari muddatni kutadi."
  - q: "Playbook'da `enable` qadami `mfa`, `oauth` va `mailrules` dan keyin turadi. Nega?"
    options:
      - "MFA va OAuth'ni faqat o'chirilgan akkauntda o'zgartirish mumkin"
      - "O'chiq akkaunt xarajat talab qilmaydi, shuning uchun shoshilinmaydi"
      - "Yoqishdan keyingina eski sessiyalar bekor bo'lib, tozalash tugaydi"
      - "Hujumchi qoldirgan yo'l ochiq holda akkaunt yoqilsa, u yana undan foydalanadi"
    answer: 3
    explain: "Qaytarish mezoni: barcha qoldiq yo'llar yopilgan. Aks holda tiklash xuddi buzilgan holatni qaytaradi."
  - q: "Buzilgan akkaunt xizmat (service) akkaunti, u to'lov integratsiyasini yuritadi. Playbook'ning \"avval o'chir\" qadami haqida to'g'ri fikr?"
    options:
      - "Darhol o'chiriladi: xavfsizlik har qanday biznes oqibatidan ustun"
      - "O'chirish narxi va muqobil cheklov baholanib, egasi tasdiqlaydi"
      - "Xizmat akkaunti interaktiv kirmaydi, unga containment kerak emas"
      - "Kalitni ish vaqtidan keyin almashtirish yetadi"
    answer: 1
    explain: "Containment narxga ega. Tasdiq talab qiladigan qadam shu baho uchun; baribir nazoratsiz qoldirilmaydi."
task:
  title: "Dalildan tozalash ro'yxati"
  prompt: |
    `remediation(events, user, badIps)` funksiyasini yozing. U `idp` hodisalaridan shu `user` uchun, manbasi `badIps` ichida va `data.result` qiymati `success` bo'lgan yozuvlarni oladi va takrorsiz, saralangan ro'yxat qaytaradi:

    - `data.sessionId` bor bo'lsa `"session:<id>"`;
    - `data.event` `inbox-rule-created` bo'lsa `"rule:<ruleName>"`;
    - `data.event` `mail-forwarding-enabled` bo'lsa `"forward:<forwardTo>"`.
  lang: ts
  starter: |
    function remediation(events: any[], user: string, badIps: string[]) {
      // TODO: hozir faqat sessiyalar yig'iladi, manba va natija tekshirilmaydi
      return events.filter((e) => e.user === user && e.data.sessionId).map((e) => "session:" + e.data.sessionId);
    }

    const d = soc.day({ date: "2026-03-03", seed: 5, scenarios: ["bec"] });
    console.log(remediation(d.of("idp"), "b.aliyev", ["203.0.113.200"]));
  solution: |
    function remediation(events: any[], user: string, badIps: string[]) {
      const out = new Set<string>();
      for (const e of events) {
        if (e.user !== user || !badIps.includes(e.src) || e.data.result !== "success") continue;
        if (e.data.sessionId) out.add("session:" + e.data.sessionId);
        if (e.data.event === "inbox-rule-created") out.add("rule:" + e.data.ruleName);
        if (e.data.event === "mail-forwarding-enabled") out.add("forward:" + e.data.forwardTo);
      }
      return [...out].sort();
    }

    const d = soc.day({ date: "2026-03-03", seed: 5, scenarios: ["bec"] });
    console.log(remediation(d.of("idp"), "b.aliyev", ["203.0.113.200"]));
  solutionNotes: |
    - Ro'yxat xodim xotirasiga emas, hodisalarga tayanadi: qoidaning nomi nuqta bo'lsa ham topiladi.
    - Manba va foydalanuvchi filtri birga: boshqa odamning yoki o'z qurilmasidagi sessiya o'chirilmaydi.
    - `badIps` to'liq bo'lmasa ro'yxat ham to'liq emas. Ro'yxat scoping bilan birga kengaytiriladi.
  checklist:
    - "Faqat shu akkaunt va shubhali manbalar"
    - "Muvaffaqiyatsiz urinishlar kirmaydi"
    - "Sessiya, qoida va yo'naltirish alohida yozuv"
    - "Takrorlar yo'q"
---

## Muammo

Ertalab buxgalteriya xabar beradi: hamkor kompaniyaga "bank rekvizitlari o'zgardi" degan xat Botir Aliyev nomidan ketgan. L1 tahlilchisi parolni almashtiradi va "hal qilindi" deb yozadi. Ikki soatdan keyin o'sha akkauntdan xatlar yana tashqi manzilga yo'naltirilayotgani ko'rinadi. Parol yangi, lekin yo'naltirish qoidasi joyida, eski sessiya esa hech kim tegmagani uchun tirik.

Buzilgan akkaunt - bir nechta mustaqil narsa: parol, sessiyalar, tokenlar, MFA usullari, uchinchi tomon ilovalarga berilgan ruxsatlar va pochta sozlamalari. Har biri alohida yopiladi. **Playbook** aynan shu ro'yxatni va ularning tartibini oldindan yozib qo'yadi, shunda tungi smenada hech qaysisi unutilmaydi.

## Asosiy g'oya

Valid Accounts (ATT&CK `T1078`) usulida hujumchi haqiqiy credential yoki sessiya bilan kiradi, ya'ni logda hammasi "muvaffaqiyatli kirish" bo'lib ko'rinadi. Shuning uchun **akkaunt buzilishi** javobi ikki savolga tayanadi: u nima bilan kirdi (parol, token, sessiya) va ichkarida nima qoldirdi.

Tartib quyidagicha. Ayrim qadamlar oldingisini kutadi, ayrimlari (masalan, `oauth` va `mailrules`) bir-biriga bog'liq emas.

| Qadam | Nima qilinadi | Nega shu yerda |
|---|---|---|
| 1. `evidence` | kirish loglari, sessiyalar, pochta qoidalari va ruxsatlarni eksport qilish | keyingi qadamlar holatni o'zgartiradi |
| 2. `disable` | akkauntni vaqtincha o'chirish (tasdiq bilan) | yangi kirishni to'xtatadi |
| 3. `revoke` | sessiya va refresh tokenlarni bekor qilish | oldin berilgan kirish davom etmasin |
| 4. `password` | parolni almashtirish | o'g'irlangan parol keraksiz bo'ladi |
| 5. `mfa` | MFA usullarini tekshirib qayta ro'yxatdan o'tkazish | qo'shilgan begona usul qolmasin |
| 6. `oauth` | begona ilova ruxsatlarini olib tashlash | ilova parolsiz ishlayveradi |
| 7. `mailrules` | pochta qoidasi va yo'naltirishni o'chirish | ma'lumot chiqishi to'xtaydi |
| 8. `enable` | akkauntni yoqish va kuzatuv (tasdiq bilan) | hammasi yopilgandan keyin |

Microsoft'ning token theft playbook'i shunga yaqin ro'yxat beradi: ta'sirlangan akkaunt va qurilmalarni o'chirish, tokenlarni bekor qilish, parollarni almashtirish, qo'shilgan credential va qurilmalarni o'chirish, shubhali pochta qoidalarini o'chirish. CISA playbook'i containment'dan oldin dalil uchun nusxa olishni ham eslatadi.

## Chuqurroq: nima nimani o'ldiradi

### Parol sessiyani o'ldirmaydi

65-darsda ko'rdik: kirishdan keyin ilova tokenlar beradi va ular parolni qayta so'ramaydi. Microsoft Entra hujjati bo'yicha access token odatda bir soat yashaydi, refresh token esa uzoqroq. Parol almashtirish ularni har doim darhol bekor qilmaydi. Entra'da `Revoke-MgUserSignInSession` foydalanuvchining refresh tokenlarini bekor qiladi. Ilova bergan o'z sessiya cookie'si esa ilova nazoratida: uni ilovada alohida tugatish yoki qisqa muddat bilan cheklash kerak bo'ladi. Davomiy kirish tekshiruvi (CAE) qo'llaydigan resurslar bekor qilishni tezroq sezadi.

On-premises Active Directory bo'lsa, o'sha hujjat akkauntni o'chirishni va parolni ikki marta almashtirishni tavsiya qiladi (pass-the-hash va replikatsiya kechikishi xavfiga qarshi), hamda ogohlantiradi: akkaunt buzilmagan deb ishonch bo'lsa, bitta almashtirish yetadi.

### MFA, ilova ruxsati va pochta

MFA tekshiruvida oxirgi qo'shilgan telefon, autentifikator va xavfsizlik kaliti vaqtini kirish vaqti bilan solishtiring. Hujumchi o'z usulini qo'shgan bo'lsa, parol almashtirilgandan keyin ham u akkauntni tiklay oladi.

OAuth ilova ruxsati (consent) foydalanuvchi nomidan API chaqiradigan alohida kanal. Parol va MFA unga ta'sir qilmasligi mumkin. Ilova nomiga emas, so'ragan huquqlariga (`scope`), kim tasdiqlaganiga va qachon qo'shilganiga qarang (72-darsda batafsil).

Pochta qoidasi BEC'da asosiy iz: kalit so'zli xatlarni boshqa papkaga yashirish, o'qilgan deb belgilash, tashqi manzilga yo'naltirish. Mazmun bo'yicha shartlar hujumchi nimaga qiziqqanini aytadi.

### Qamrov

Akkaunt yakka emas. Qidiring: shu manba IP'dan boshqa akkauntlarga urinish (62-dars), shu akkaunt yuborgan xatlar (ichki phishing), u orqali erishilgan fayllar va ilovalar, imtiyozli rol berilganmi (64-dars). Qamrov kengaysa playbook har yangi akkaunt uchun qayta ishga tushadi.

### Xizmat va imtiyozli akkauntlar

Xizmat akkauntini o'chirish integratsiyani to'xtatadi, imtiyozli akkauntni esa o'chirmaslik butun domenni xavf ostida qoldiradi. Playbook'da har akkaunt turi uchun egasi, muqobil containment (manbani cheklash, kalitni almashtirish) va tasdiqlovchi yoziladi. Break-glass akkaunt buzilsa, uni ishlatmaydigan alohida yo'l kerak.

### Dalil: nimani saqlash

`evidence` qadami bir qator buyruq emas, ro'yxat. Har yozuv qayerdan olingani va qachon olingani bilan saqlanadi.

| Nima | Nega | Yo'qolish xavfi |
|---|---|---|
| Kirish loglari (manba, qurilma, MFA natijasi, sessiya ID) | qaysi kirish begona ekanini ajratadi | retention muddati qisqa bo'lishi mumkin |
| Audit logi: parol, MFA usuli, rol, ilova ruxsati o'zgarishlari | hujumchi nima qoldirganini ko'rsatadi | xuddi shunday |
| Pochta qoidalari va yo'naltirish sozlamasi | maqsad va ta'sirlangan xatlar | o'chirilsa qaytmaydi |
| Akkaunt yuborgan va o'qigan xatlar ro'yxati | keyingi jabrlanuvchilar, ma'lumot ta'siri | foydalanuvchi o'chirishi mumkin |
| OAuth ilovalari va ularning huquqlari | parolsiz kirish kanali | olib tashlansa tafsilot yo'qoladi |

Pochta mazmunini ochish - 2-darsdagi vakolat masalasi: kerakli doirada, chipta bilan, va faqat hodisaga aloqador yozuvlar.

### Foydalanuvchi bilan suhbat

Akkaunt egasi muhim manba va ko'pincha jabrlanuvchi. Undan ayblovsiz so'rang: oxirgi haftada noodatiy xat, kirish oynasi yoki MFA so'rovi bo'ldimi; yangi ilovaga ruxsat berdimi; qaysi qurilmalardan kiradi; qoida va yo'naltirishni o'zi yaratganmi. "O'zim yaratdim" javobi benign true positive bo'lishi mumkin, lekin logdagi manba bilan solishtiriladi. Suhbat hodisa tasdiqlanganini bildiradigan kanalda emas, telefon yoki shaxsan o'tsin: buzilgan pochtaga yozilgan savolni hujumchi javoblaydi.

Yangi parol va MFA ro'yxatga olish ham ishonchli kanal orqali beriladi. Yordam stoliga qo'ng'iroq qilib parol tiklashni so'ragan odamning shaxsini tekshirish qoidasi shu yerda ham ishlaydi.

### Qaytarish va kuzatuv

`enable` dan keyin ish tugamaydi. Kuzatuv davrida (muddatini jamoa belgilaydi) shu akkaunt uchun yangi manbadan kirish, yangi qoida, MFA usuli va ilova ruxsatiga alert darajasi ko'tariladi. Hujumchi manzillari ro'yxatdagi boshqa akkauntlarda ham qidiriladi. Kuzatuv tugaganda natija kartaga yoziladi: nima topildi, nima topilmadi va qaysi manba bo'lmagani uchun tekshirilmadi.

### Playbook'ni o'lchash

Playbook qog'ozda to'g'ri bo'lib, amalda sekin bo'lishi mumkin. Har ishga tushishda uch vaqtni yozing: alert'dan `disable` gacha, `disable` dan barcha sessiyalar rad etilguncha va `enable` gacha. Ikkinchi raqam odatda eng kam o'lchanadigani: u bekor qilish buyrug'i bajarilgan vaqt emas, eski sessiyadan oxirgi muvaffaqiyatli so'rov vaqti. Uni log'dan o'qing. Qayta ochilgan hodisalar soni ham ko'rsatkich: `enable` dan keyin yana begona faollik chiqsa, qaysi qadam qoldiqni ko'rmaganini tahlil qiling va playbook'ga qo'shing (94-dars). Qadam muvaffaqiyati "bajarildi" tugmasi bilan emas, natija so'rovi bilan tasdiqlanadi: qoidalar ro'yxati bo'sh, ilova ruxsati yo'q, yangi MFA usuli egasiniki.

### Bir nechta akkaunt birga buzilganda

Phishing yoki spraying odatda bitta odam bilan to'xtamaydi. Bir nechta akkaunt ta'sirlansa, ularni bitta ro'yxatda yuriting: akkaunt, birinchi begona kirish, qaysi qadam bajarilgan, kim tasdiqlagan. Ustuvorlik imtiyoz va ta'sir bo'yicha: administrator va to'lov bilan ishlaydigan akkaunt oldin. Ommaviy parol almashtirishni e'lon qilishdan oldin yordam stoli va foydalanuvchilarga ko'rsatma tayyor bo'lsin, aks holda soxta "parolingizni yangilang" xati aynan shu shovqinda muvaffaqiyat qozonadi. Ommaviy amal blast radius cheklovi ostida, tasdiq bilan bajariladi (93-dars).

## Misol: BEC izidan tozalash ro'yxati

> **Ta'lim maqsadida.** Sessiya o'g'irlash va pochta qoidasi yaratish bu yerda faqat himoyachi ko'radigan sintetik log sifatida berilgan. Bunday amalni ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) va 278-4-moddasi (Kompyuter axborotini modifikatsiyalashtirish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

```soc run
const d = soc.day({ date: "2026-03-03", seed: 5, scenarios: ["bec"] });
for (const e of d.of("idp").filter((x) => x.user === "b.aliyev"))
  console.log(e.time.slice(11, 19), e.data.event, e.data.result, e.src, e.data.sessionId ?? "-", e.data.device);
```

```text
03:56:16 signin success 198.51.100.2 - managed
06:00:00 signin success 203.0.113.200 s-c3d4 unmanaged
06:07:00 inbox-rule-created success 203.0.113.200 s-c3d4 unmanaged
06:08:20 mail-forwarding-enabled success 203.0.113.200 s-c3d4 unmanaged
15:47:06 signin success 198.51.100.85 - mobile
```

`06:00:00` da boshqarilmaydigan qurilmadan sessiya bilan kirish bor va undan oldin shu manbadan interaktiv kirish yo'q. Keyin qoida va yo'naltirish shu sessiyada yaratilgan. Ertalabki va kechki `managed` va `mobile` kirishlar egasiniki bo'lishi mumkin: ularni tozalash ro'yxatiga qo'shmaymiz, lekin tasdiqlatamiz.

Endi vaqt hisobi. `soc.identity.sessionAfter` umumiy OAuth modeli: access token 1 soat, refresh token 90 kun. Bu mahsulotning aniq xulqi emas.

```soc run
const issued = soc.time.parse("2026-03-03T06:00:00Z");
const act = soc.time.parse("2026-03-03T08:00:00Z");
const soat = (t) => soc.time.iso(t).slice(0, 16);
const variants = {
  "faqat parol": soc.identity.sessionAfter({ issued, passwordReset: act }),
  "parol va revoke": soc.identity.sessionAfter({ issued, passwordReset: act, revokeSessions: act }),
  "davomiy tekshiruv": soc.identity.sessionAfter({ issued, revokeSessions: act, continuousCheck: true }),
};
for (const [n, v] of Object.entries(variants)) console.log(n, "-> access tugashi:", soat(v.accessUntil));
```

```text
faqat parol -> access tugashi: 2026-06-01T07:00
parol va revoke -> access tugashi: 2026-03-03T09:00
davomiy tekshiruv -> access tugashi: 2026-03-03T08:00
```

Faqat parol almashtirilsa, modelda kirish oylab davom etadi. Bekor qilish bilan u bir soatgacha cho'ziladi, davomiy tekshiruv bilan shu zahoti to'xtaydi. Shuning uchun `revoke` dan keyin yana bir soat log kuzatiladi.

Uchinchi blok playbook'ni modelda ijro etadi. `disable` va `enable` tasdiq talab qiladi.

```soc run
const pb = soc.ir.playbooks.account;
const first = soc.ir.run(pb, { incident: "INC-89", targets: ["b.aliyev"] });
console.log(first.log.slice(0, 4).map((l) => `${l.step}:${l.status}`).join(" "));
const second = soc.ir.run(pb, { incident: "INC-89", targets: ["b.aliyev"], approvals: ["disable", "enable"], done: first.done, fail: ["oauth"] });
console.log(second.log.map((l) => `${l.step}:${l.status}`).join("\n"));
console.log("xato tartib:", JSON.stringify(soc.ir.checkOrder(pb, ["password", "evidence", "disable"])));
```

```text
evidence:done disable:waiting revoke:blocked password:blocked
evidence:already
disable:done
revoke:done
password:done
mfa:done
oauth:failed
mailrules:done
enable:blocked
xato tartib: [{"step":"password","needs":"disable"}]
```

Birinchi yurishda tasdiq yo'qligi uchun `disable` kutadi va unga bog'liq qadamlar `blocked`. Ikkinchi yurishda `evidence` qayta bajarilmaydi (`already`). `oauth` muvaffaqiyatsiz bo'lgani uchun `enable` bloklanadi: yarim tozalangan akkaunt yoqilmaydi. Oxirgi qator xato tartibni ko'rsatadi: parol akkaunt o'chirilishidan oldin almashtirilgan. Tekshiruv faqat to'g'ridan-to'g'ri bog'liqlikni aytadi, `evidence` `disable` orqali talab qilinadi.

### Mashq: dalildan tozalash ro'yxati

Qo'lda o'qilgan ro'yxat unutishga moyil. Uni hodisalardan chiqaring.

```soc run
function remediation(events: any[], user: string, badIps: string[]) {
  // TODO: hozir faqat sessiyalar yig'iladi, manba va natija tekshirilmaydi
  return events.filter((e) => e.user === user && e.data.sessionId).map((e) => "session:" + e.data.sessionId);
}

const d = soc.day({ date: "2026-03-03", seed: 5, scenarios: ["bec"] });
console.log(remediation(d.of("idp"), "b.aliyev", ["203.0.113.200"]));
```

```soc test
const ds = soc.day({ date: "2026-03-03", seed: 5, scenarios: ["bec"] });
const run = () => remediation(ds.of("idp"), "b.aliyev", ["203.0.113.200"]);
const mk = (user, src, data) => ({ user, src, data: { result: "success", ...data } });
check("BEC ro'yxati uch bandli", () => run().join() === "forward:arxiv@tashqi-pochta.test,rule:.,session:s-c3d4");
check("boshqa foydalanuvchi qo'shilmaydi", () => remediation([mk("x", "192.0.2.9", { event: "signin", sessionId: "s1" })], "y", ["192.0.2.9"]).length === 0);
check("ishonchli manba qo'shilmaydi", () => remediation([mk("x", "10.0.0.1", { event: "signin", sessionId: "s1" })], "x", ["192.0.2.9"]).length === 0);
check("muvaffaqiyatsiz urinish qo'shilmaydi", () => remediation([mk("x", "192.0.2.9", { event: "signin", sessionId: "s1", result: "failure" })], "x", ["192.0.2.9"]).length === 0);
check("boshqa qoida va takrorsiz", () => remediation([mk("x", "192.0.2.9", { event: "inbox-rule-created", ruleName: "arxiv", sessionId: "s2" }), mk("x", "192.0.2.9", { event: "signin", sessionId: "s2" })], "x", ["192.0.2.9"]).join() === "rule:arxiv,session:s2");
```

## Qachon qo'llamaslik kerak

**Tasdiqlanmagan alertda to'liq playbook ishga tushirmang.** Sayohatdagi xodimning impossible travel alerti (65-dars) uchun akkauntni o'chirish ishini to'xtatadi. Avval egasi bilan alohida kanalda tasdiqlang; shubha kuchli bo'lsa, eng yengil qadam (sessiyani bekor qilish) bilan boshlang.

**Ko'r-ko'rona tartib.** Faol ma'lumot chiqishi davom etayotgan bo'lsa, to'liq eksportni kutmasdan `disable` bajariladi va nega shunday qilingani yoziladi. Dalil muhim, zarar to'xtashi ham muhim.

**Hujumchini ogohlantirish.** Akkauntlar birin-ketin o'chirilsa, u qolganlariga o'tadi. Qamrov keng bo'lsa, o'chirishni bir vaqtga rejalashtiring (86-dars).

**Faqat akkauntga qarash.** Agar parol qurilmadagi zararli dasturdan olingan bo'lsa, parol almashtirish aynan o'sha qurilmadan kiritilsa yana o'g'irlanadi. Qurilmani ham tekshiring.

## Amalda nima qilish kerak

- playbook'ga har qadam uchun buyruq yoki konsol yo'li, egasi, tasdiqlovchi va muvaffaqiyat tekshiruvi yozing;
- bekor qilish qadamini sinov akkauntida o'lchang: necha daqiqada eski sessiya rad etiladi;
- pochta qoidasi va yo'naltirish yaratilishiga, yangi MFA usuli va yangi OAuth consent'ga alert yozing;
- qaytarish mezoni: barcha qadam yashil, egasi tasdiqladi, 24 soat kuzatuv muddati belgilandi (muddat jamoa qarori);
- hodisa kartasida "nima ko'rildi, nima o'chirildi, dalil qayerda" turadi.

## Xulosa

- Akkaunt buzilishi parol, sessiya, token, MFA, ilova ruxsati va pochta sozlamasidan iborat: hammasi alohida yopiladi.
- Avval dalil, keyin o'chirish va bekor qilish, oxirida yoqish.
- Parol almashtirish sessiyani tugatmaydi; access token muddatigacha yashashi mumkin.
- Tasdiqsiz yoki muvaffaqiyatsiz qadam unga bog'liq qadamlarni bloklaydi.
- Keyingi dars ransomware playbook'i: birinchi soat qarorlari va tiklash tartibi.
