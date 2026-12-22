---
n: 72
slug: saas-va-oauth
title: "SaaS va OAuth ilovalari: ruxsatlar, consent va token nazorati"
summary: "Uchinchi tomon ilovasi parolsiz va MFA so'ramasdan pochta yoki fayllarga kira olishi mumkin. Scope va consent'ni o'qish, ilova inventari, xavfli ruxsatni topish va tokenni to'g'ri bekor qilish."
duration: 60
sources:
  - id: attack-t1528
    note: "Application access token o'g'irlash va zararli consent orqali olish"
  - id: rfc-6749
    note: "Access token, refresh token va scope ta'riflari (1.4, 1.5, 3.3)"
  - id: ms-oauth-consent
    note: "Consent hodisasini tekshirish, ilovani o'chirib qo'yish, consent siyosati"
  - id: cisa-scuba
    note: "M365 va Google Workspace uchun xavfsiz sozlama bazaviy to'plamlari"
  - id: ms-app-consent-policies
    note: "foydalanuvchi roziligi siyosati va Microsoft boshqaradigan standart siyosat"
quiz:
  - q: "OAuth'da `scope` nimani belgilaydi?"
    options:
      - "Foydalanuvchi ilovaga kirishda qanday MFA usulidan o'tishi kerakligini"
      - "Ilovaga beriladigan token bilan qaysi resursda nima qilish mumkinligini"
      - "Ilova tokenini qaysi IP manzil va qurilmalardan ishlatishi mumkinligini"
      - "Berilgan access token qancha vaqt yaroqli bo'lib turishini"
    answer: 1
    explain: "RFC 6749 bo'yicha scope so'ralayotgan kirish doirasi. Token shu doirada ishlaydi."
  - q: "Foydalanuvchi parolini almashtirdi. Unga consent berilgan uchinchi tomon ilovasi haqida nima deyish mumkin?"
    options:
      - "Parol almashgani uchun ilovaga chiqarilgan barcha tokenlar va grant albatta bekor bo'lgan"
      - "Consent parolga bog'langani uchun ilova tenantdan avtomatik o'chiriladi va qayta rozilik so'raydi"
      - "Kafolat yo'q: ilovaning grant va tokenlari alohida tekshirilib, bekor qilinishi kerak"
      - "Ilova keyingi so'rovda yangi parolni so'raydi, foydalanuvchi kiritmaguncha ma'lumotni o'qiy olmaydi"
    answer: 2
    explain: "Microsoft hujjatidagi jadvalda ayrim token turlari parol almashtirilganda yashab qoladi. Grant va refresh tokenlar alohida bekor qilinadi."
  - q: "Delegated va application ruxsatining farqi?"
    options:
      - "Delegated kirgan foydalanuvchi nomidan, application esa foydalanuvchisiz ishlaydi"
      - "Delegated ruxsat faqat o'qishga, application ruxsati esa faqat yozish va o'chirishga beriladi"
      - "Ikkalasi bir xil qamrovga ega, farqi faqat tokenning amal qilish muddatida bo'ladi"
      - "Application ruxsatini har bir foydalanuvchi o'zi beradi va u faqat o'z ma'lumotiga ta'sir qiladi"
    answer: 0
    explain: "Application ruxsati kirgan foydalanuvchisiz ishlaydi, shuning uchun qamrovi butun tashkilot bo'lishi mumkin."
  - q: "Zararli ilovani topdingiz. Microsoft qo'llanmasi nega uni darhol o'chirish emas, avval o'chirib qo'yishni (disable) tavsiya qiladi?"
    options:
      - "O'chirish audit logidagi consent yozuvlarini ham yo'q qiladi, disable esa loglarni to'xtatadi"
      - "O'chirilgan ilova yangi rozilik bilan qaytishi mumkin, disable yangi tokenni to'sadi"
      - "Disable chiqarilgan access tokenlarni bir zumda bekor qiladi, o'chirish esa bunday qilmaydi"
      - "Uchinchi tomon ilovasini tenantdan o'chirib bo'lmaydi, faqat nashriyot uni olib tashlay oladi"
    answer: 1
    explain: "O'chirilgan ilovaga yana rozilik berilsa, u qaytadi. O'chirib qo'yilgan holat buni to'sadi va dalil ham saqlanadi."
  - q: "Ilova nashriyoti tasdiqlangan (verified), lekin `Mail.Send` so'raydi. Xulosa?"
    options:
      - "Xavfsiz: tasdiqlangan nashriyot so'ragan ruxsatlar Microsoft tomonidan tekshirilgan hisoblanadi"
      - "Zararli: tasdiqlangan bo'lsa ham `Mail.Send` so'ragan ilova firibgarlik uchun yaratilgan"
      - "Tasdiq faqat nashriyot kimligini bildiradi, ruxsatga ehtiyoj bor-yo'qligi alohida baholanadi"
      - "Faqat `offline_access` ham so'ralsa tekshiriladi, aks holda `Mail.Send` foydalanuvchisiz ishlamaydi"
    answer: 2
    explain: "Verified publisher kim ekanini tasdiqlaydi; ilovaga shuncha ruxsat kerakmi degan savolga javob bermaydi."
  - q: "`offline_access` scope'i nima beradi?"
    options:
      - "Qurilmada internet yo'q paytda ham ilova pochta va fayllarning mahalliy nusxasini o'qiydi"
      - "Foydalanuvchi oflayn bo'lsa, ilova faqat uning profil ma'lumotini ko'ra oladi xolos"
      - "Foydalanuvchi ruxsatlariga admin darajasidagi qo'shimcha huquq qo'shadi va uni uzaytiradi"
      - "Refresh token orqali foydalanuvchi qatnashmasdan yangi access token olib turish imkonini"
    answer: 3
    explain: "Refresh token uzoq yashaydi va yangi access token olish uchun ishlatiladi."
task:
  title: "Ilova bo'yicha qaror"
  lang: ts
  prompt: |
    `appDecision(app)` funksiyasini yozing. Keng ruxsatlar: `Mail.Read`, `Mail.ReadWrite`, `Mail.Send`, `Files.Read.All`, `Files.ReadWrite.All`, `Directory.ReadWrite.All`. Qoidalar shu tartibda (kurs qoidasi, standart emas):

    1. keng ruxsat bor, nashriyot tasdiqlanmagan va `newSourceIp` bor: `"ochirib-tekshirish"`;
    2. keng ruxsat bor va `lastUsedDays` 90 dan katta: `"olib-tashlash"`;
    3. keng ruxsat bor: `"korib-chiqish"`;
    4. aks holda: `"qoldirish"`.
  starter: |
    type App = { name: string; verified: boolean; scopes: string[]; lastUsedDays: number; newSourceIp?: boolean };

    const BROAD = ["Mail.Read", "Mail.ReadWrite", "Mail.Send", "Files.Read.All", "Files.ReadWrite.All", "Directory.ReadWrite.All"];

    // Boshlang'ich kod: faqat nashriyot tasdig'iga qaraydi.
    export function appDecision(a: App): string {
      return a.verified ? "qoldirish" : "korib-chiqish";
    }

    for (const a of soc.cloud.sampleApps()) console.log(a.name, "->", appDecision(a));
  solution: |
    type App = { name: string; verified: boolean; scopes: string[]; lastUsedDays: number; newSourceIp?: boolean };

    const BROAD = ["Mail.Read", "Mail.ReadWrite", "Mail.Send", "Files.Read.All", "Files.ReadWrite.All", "Directory.ReadWrite.All"];

    export function appDecision(a: App): string {
      if (!a.scopes.some((s) => BROAD.includes(s))) return "qoldirish";
      if (!a.verified && a.newSourceIp) return "ochirib-tekshirish";
      if (a.lastUsedDays > 90) return "olib-tashlash";
      return "korib-chiqish";
    }

    for (const a of soc.cloud.sampleApps()) console.log(a.name, "->", appDecision(a));
  solutionNotes: |
    - Avval keng ruxsat bor-yo'qligi ajratiladi: tor ruxsatli ilova navbatni to'ldirmasin.
    - Tasdiqlangan nashriyot keng ruxsatni yo'q qilmaydi, u ham ko'rib chiqiladi.
    - `ochirib-tekshirish` disable degani: dalil saqlanadi, yangi token berilmaydi.
  checklist:
    - "Keng ruxsatsiz ilova qoldiriladi"
    - "Tasdiqlanmagan va yangi manbali ilova o'chirib tekshiriladi"
    - "Uzoq ishlatilmagan keng ruxsat olib tashlanadi"
    - "Tasdiqlangan keng ruxsatli ilova ham ko'rib chiqiladi"
---

## Muammo

Buxgalter b.aliyev "PDF faylni ochish uchun ruxsat bering" oynasida "Qabul qilish" tugmasini bosdi. Paroli sir bo'lib qoldi, MFA ishlab turibdi. Lekin endi begona ilova uning pochtasini o'qiy oladi va nomidan xat yubora oladi. Ilova parol bilan emas, unga berilgan token bilan ishlaydi, shuning uchun kirish loglarida noto'g'ri parol ham, MFA so'rovi ham ko'rinmaydi.

65-darsda o'g'irlangan sessiyani ko'rdik. Bu yerda token o'g'irlanmaydi ham: foydalanuvchi uni o'zi beradi. ATT&CK bunday holatni T1528 (Steal Application Access Token) ostida tasvirlaydi, keyingi ishlatilishini esa T1550.001 (Application Access Token).

## Asosiy g'oya

### OAuth'ning uch tushunchasi

RFC 6749 bo'yicha:

- **access token** himoyalangan resursga kirish uchun hisob ma'lumoti; u aniq doira va muddat bilan beriladi;
- **refresh token** yangi access token olish uchun ishlatiladi va ixtiyoriy;
- **scope** so'ralayotgan kirish doirasi.

Microsoft identity platformasida access token odatda bir soatcha yashaydi, refresh token esa ancha uzoq. `offline_access` scope'i ilovaga foydalanuvchi qatnashmasdan kirishni davom ettirish imkonini beradi.

### Ruxsat turi qamrovni belgilaydi

| Tur | Kim nomidan | Kim rozilik beradi |
|---|---|---|
| delegated | kirgan foydalanuvchi | foydalanuvchi yoki admin |
| application | foydalanuvchisiz, ilovaning o'zi | admin |

Microsoft Graph ma'lumotnomasida `Mail.Read`, `Mail.Send` va `Files.ReadWrite.All` kabi delegated ruxsatlar admin roziligini talab qilmaydi deb belgilangan, `Directory.ReadWrite.All` esa talab qiladi. Lekin bu yakuniy javob emas: tenant'ning consent siyosati foydalanuvchi roziligini toraytiradi. Microsoft boshqaradigan standart siyosat (yangi tenant'larda default) pochta o'qish va keng fayl ruxsatlariga, masalan `Mail.Read` va `Files.ReadWrite.All` ga, foydalanuvchining o'zi rozilik berishiga yo'l qo'ymaydi. Eski yoki yumshoqroq sozlangan tenant'da esa oddiy foydalanuvchi o'z pochtasiga kirishni begona ilovaga bera olishi mumkin. Shuning uchun amaldagi siyosatni tekshiring.

## Chuqurroq: inventar, baholash va bekor qilish

### Nimani inventarga yozamiz

Uchinchi tomon ilovalari ko'rinmas aktivga aylanadi. Har biri uchun: nomi va identifikatori, nashriyot tasdiqlanganmi, qaysi scope'lar, delegated yoki application, kim rozilik bergan (foydalanuvchi yoki admin), nechta foydalanuvchi, oxirgi ishlatilgan vaqt, egasi (tashkilot ichida javobgar kishi). Egasi yo'q ilova egasiz server kabi: hech kim uni yangilamaydi, kerakligini bilmaydi va hodisada savolga javob bermaydi.

Manbalar: identity provayder portali yoki API'si va audit logi. Microsoft qo'llanmasi consent hodisasini audit logidan "Consent to application" harakati bo'yicha qidirishni va `IsAdminConsent` qiymatiga qarashni ko'rsatadi (playbook matnida u `IsAdminContent` deb yozilgan). Yozuv kechikib chiqishi mumkin (o'ttiz daqiqadan bir sutkagacha), shuning uchun "logda yo'q" degan xulosa vaqtni hisobga olsin.

### Scope'ni o'qish

Scope nomi qisqa, oqibati esa keng. O'qishda uch savol bering: nimaga kiradi, faqat o'qiydimi yoki o'zgartiradimi, va qancha odamning ma'lumotiga.

| Scope | Amalda nimani anglatadi | E'tibor |
|---|---|---|
| `User.Read` | kirgan foydalanuvchining profili | odatda past |
| `Mail.Read` | foydalanuvchi xatlarini o'qish | maxfiy yozishma, parol tiklash xatlari |
| `Mail.ReadWrite` | xatlarni o'zgartirish va o'chirish | iz yashirilishi mumkin; yuborish bunga kirmaydi |
| `Mail.Send` | foydalanuvchi nomidan yuborish | ichki phishing uchun ishonchli manzil |
| `Files.Read.All` | foydalanuvchi ko'ra oladigan barcha fayllar | ulashilgan papkalar ham |
| `Directory.ReadWrite.All` | katalog obyektlarini o'zgartirish | admin darajasidagi ta'sir |

`All` qo'shimchasi alohida diqqat talab qiladi: delegated ruxsatda qamrov foydalanuvchi ko'ra oladigan hamma narsa, application ruxsatida esa tashkilot bo'ylab bo'lishi mumkin. Moliya yoki rahbariyat foydalanuvchisi bergan tor tuyulgan ruxsat ham katta ta'sirga ega, chunki uning ko'ra oladigan ma'lumoti ko'p. Shuning uchun inventarda kim rozilik bergani ball kabi muhim.

### Token iziga qaysi joyda qaraladi

Ilova token bilan ishlaganda foydalanuvchining interaktiv kirishi bo'lmaydi. Iz boshqa yozuvlarda: ilova (yoki service principal) kirishlari, pochta va fayl audit loglari, ruxsat berish va o'zgartirish hodisalari. Tahlilchi faqat foydalanuvchi kirish logiga qarasa, "hammasi joyida" degan noto'g'ri xulosaga kelishi mumkin. Manbalar qaysi litsenziya va sozlamada yoqilishini oldindan tekshiring: hodisa kuni yoqilgan log orqaga qaytib yozmaydi.

Vaqt chizig'ini shunday tuzing: consent vaqti, birinchi token ishlatilgan vaqt, manba manzillari, o'qilgan yoki yuborilgan obyektlar, bekor qilish vaqti. Consent'dan bekor qilishgacha bo'lgan oraliq ta'sir doirasini chegaralaydi. O'qilgan narsani aniqlab bo'lmasa, ilovaning ruxsati yetgan barcha ma'lumot ko'rilishi mumkin edi deb yozing va shaxsiy ma'lumot bo'lsa, huquqshunosni erta jalb qiling.

### Foydalanuvchi bilan gaplashish

Rozilik bergan xodim dalilning muhim manbai. Undan oyna qayerdan chiqqani, qaysi xat yoki sayt olib kelgani va nima kutganini so'rang. Ayblov ohangi keyingi xabarlarni to'xtatadi; 67-darsdagi phishing xabar berish madaniyati bu yerda ham ishlaydi. Xuddi shu havola boshqalarga borgan bo'lishi mumkin: pochtada qidiring va shu ilovaga consent bergan barcha foydalanuvchilarni ro'yxatga oling.

### Shubha belgilari

- nashriyot tasdiqlanmagan, nomi ichki yoki mashhur xizmatga o'xshatilgan;
- ilova vazifasiga mos kelmaydigan scope (PDF ko'ruvchi pochta yubormoqchi);
- `offline_access` keng ruxsat bilan birga;
- consent bittagina foydalanuvchidan, yaqinda va bir xatdan keyin;
- token yangi manbadan ishlatilmoqda;
- consent'dan keyin inbox qoidasi yoki ommaviy fayl yuklab olish (68-darsdagi iz).

Yakka belgi hukm emas. Tasdiqlanmagan ilova ichki dasturchiniki bo'lishi ham mumkin.

### Bekor qilish: tartib muhim

1. **Dalilni yozib oling**: consent vaqti, foydalanuvchilar, scope'lar, ilova identifikatori, token ishlatilgan manbalar.
2. **Ilovani o'chirib qo'ying (disable)**, o'chirib tashlamang. Microsoft Entra'da bu shu ilovaga yangi token berilishini to'sadi; o'chirilgan ilova esa yangi rozilik bilan qaytishi mumkin.
3. **Ruxsat grant'larini olib tashlang** va ta'sirlangan foydalanuvchilarning refresh tokenlarini bekor qiling.
4. **Access token muddatini hisobga oling**: allaqachon chiqarilgan token muddati tugaguncha ishlashi mumkin.
5. **Nima o'qilgan va yuborilganini tekshiring**: pochta, fayllar, qoidalar.

Parolni almashtirish o'zi yetarli emas. Microsoft'ning refresh token jadvalida ayrim token turlari parol almashtirilgandan keyin ham yashab qoladi; ishonchli yo'l sessiya va tokenlarni ochiq bekor qilish va ilova ruxsatini olib tashlash.

### Oldini olish

Foydalanuvchi consent'ini faqat tasdiqlangan nashriyot va past ta'sirli ruxsatlarga cheklang, qolgani uchun admin consent so'rovi oqimini yoqing: foydalanuvchi so'raydi, admin ko'radi. Sozlamalarni bazaviy to'plamga solishtirish uchun CISA'ning SCuBA loyihasi M365 va Google Workspace uchun xavfsiz konfiguratsiya bazalari va ScubaGear, ScubaGoggles vositalarini beradi. Ularni ishlatishdan oldin o'zingizning tenant'ingizda qanday ta'sir qilishini baholang.

### SaaS'dagi boshqa eshiklar

OAuth ilovasi yagona yo'l emas. SaaS tekshiruvida quyidagilarni ham inventarga kiriting: foydalanuvchi yaratgan API kaliti yoki shaxsiy token, webhook manzillari, tashqi mehmon akkauntlari va "havolasi bor har kim" rejimidagi fayl ulashishlari. Ularning umumiy belgisi bitta: interaktiv kirishsiz yoki tashqi odam uchun ishlaydi va xodim ketganida o'z-o'zidan yopilmasligi mumkin. Shuning uchun ishdan bo'shatish ro'yxatida akkauntni o'chirishdan tashqari shu narsalarni ko'rib chiqish qadami bo'lsin. Har SaaS uchun qaysi audit hodisasi borligini va qancha saqlanishini yozib qo'ying: ayrim xizmatlarda bu tarif rejasiga bog'liq, buni hodisa kunida emas, shartnoma paytida bilish kerak.

### Consent alerti qanday tuziladi

Har yangi consent'ga bir xil alert yuborilsa, navbat tez to'ladi va muhimi ko'rinmay qoladi. Ikki darajaga ajrating. Yuqori daraja: tasdiqlanmagan nashriyot va keng scope, yoki application ruxsati berilishi, yoki consent bergan foydalanuvchi moliya va rahbariyatdan. Past daraja: qolgan yangi ilovalar, ular kunlik ro'yxatda ko'rib chiqiladi. Alert matnida ilova nomi, scope'lar, kim rozilik bergani va shu ilovaga oldin rozilik bergan boshqa foydalanuvchilar turishi kerak, shunda navbatchi portalni titmasdan qaror boshlaydi.

## Misol: to'rt ilova

> **Ta'lim maqsadida.** Ruxsatsiz olingan token bilan pochta yoki fayllarga kirish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini); quyidagi ilovalar o'ylab topilgan. Batafsil: 2-dars.

`soc.cloud.appRisk` kursning baholash qoidasi: ballar va chegaralar o'quv evristikasi, hech bir mahsulot yoki standart shkalasi emas.

```soc run
for (const r of soc.cloud.appRisk(soc.cloud.sampleApps())) {
  console.log(`${r.name}: ${r.score} ${r.level}`);
  for (const why of r.reasons) console.log(`  - ${why}`);
}
```

```text
PDF Yordamchi: 15 high
  - keng scope: Mail.Read, Mail.Send
  - nashriyot tasdiqlanmagan
  - offline_access: foydalanuvchisiz ham kirish davom etadi
  - keng ruxsatga oddiy foydalanuvchi rozilik bergan
  - token yangi manbadan ishlatilmoqda
Eski so'rovnoma: 9 medium
  - keng scope: Files.Read.All
  - nashriyot tasdiqlanmagan
  - keng ruxsatga oddiy foydalanuvchi rozilik bergan
  - 210 kundan beri ishlatilmagan: olib tashlang
Zaxira nusxa: 8 medium
  - keng scope: Files.ReadWrite.All
  - offline_access: foydalanuvchisiz ham kirish davom etadi
Kalendar sinxron: 2 low
```

"PDF Yordamchi" bir nechta mustaqil sababni yig'gan, shuning uchun birinchi o'rinda. "Eski so'rovnoma" boshqa turdagi muammo: hujum belgisi yo'q, lekin fayllarga keng ruxsat ishlatilmasdan turibdi. "Zaxira nusxa" tasdiqlangan va admin ruxsat bergan, shunga qaramay o'rta darajada: u barcha fayllarni o'zgartira oladi. "Kalendar sinxron" tor ruxsat bilan past.

Har omil natijaga qancha ta'sir qilishini ko'rish uchun birinchi ilovani o'zgartirib ko'ramiz.

```soc run
const base = soc.cloud.sampleApps().find((a) => a.name === "PDF Yordamchi")!;
const variants = [
  ["asl holat", base],
  ["nashriyot tasdiqlangan", { ...base, verified: true }],
  ["yangi manba yo'q", { ...base, newSourceIp: false }],
  ["faqat profil scope'lari", { ...base, scopes: ["openid", "User.Read"] }],
] as const;
for (const [name, app] of variants) {
  const [r] = soc.cloud.appRisk([app]);
  console.log(`${name.padEnd(24)} ${String(r.score).padStart(2)} ${r.level}`);
}
```

```text
asl holat                15 high
nashriyot tasdiqlangan   12 high
yangi manba yo'q         12 high
faqat profil scope'lari   7 medium
```

Tasdiq ham, yangi manbaning yo'qligi ham ilovani yuqori darajadan tushirmadi: asosiy xavf pochtani o'qish va yuborish ruxsatida. Ruxsat toraytirilganda ball keskin kamaydi. Amaliy xulosa: eng katta ta'sir scope'ni cheklashda. Oxirgi qatorda tasdiqlanmagan va yangi manbali ilova o'rta bo'lib qoladi, ya'ni uni baribir ko'rish kerak.

### Qarorni hujjatlashtirish

Har ilova bo'yicha qisqa yozuv qoldiring: qaror, sabab, kim tasdiqladi, qachon qayta ko'riladi. "Zaxira nusxa" uchun masalan: egasi IT administrator a.karimov, fayllarga yozish ruxsati zaxira vazifasi uchun kerakmi degan savol ochiq, o'qish ruxsati yetarli bo'lsa toraytiriladi. Bunday yozuv keyingi tekshiruvda bir xil savolni qayta berishdan saqlaydi va istisnoning muddatsiz qolib ketishiga yo'l qo'ymaydi.

### Mashq: qaror qabul qiling

Boshlang'ich kod faqat tasdiqqa qaraydi.

```soc run
type App = { name: string; verified: boolean; scopes: string[]; lastUsedDays: number; newSourceIp?: boolean };

const BROAD = ["Mail.Read", "Mail.ReadWrite", "Mail.Send", "Files.Read.All", "Files.ReadWrite.All", "Directory.ReadWrite.All"];

// Boshlang'ich kod: faqat nashriyot tasdig'iga qaraydi.
export function appDecision(a: App): string {
  return a.verified ? "qoldirish" : "korib-chiqish";
}

for (const a of soc.cloud.sampleApps()) console.log(a.name, "->", appDecision(a));
```

```soc test
const apps = soc.cloud.sampleApps();
const by = (n: string) => appDecision(apps.find((a) => a.name === n)!);
check("PDF Yordamchi o'chirib tekshiriladi", () => by("PDF Yordamchi") === "ochirib-tekshirish");
check("eski keng ruxsat olib tashlanadi", () => by("Eski so'rovnoma") === "olib-tashlash");
check("tasdiqlangan keng ilova ko'riladi", () => by("Zaxira nusxa") === "korib-chiqish");
check("tor ruxsat qoldiriladi", () => by("Kalendar sinxron") === "qoldirish");
check("tasdiqlanmagan tor ilova qoldiriladi", () => appDecision({ name: "a", verified: false, scopes: ["User.Read"], lastUsedDays: 400, newSourceIp: true }) === "qoldirish");
check("tasdiqlangan, yangi manbali keng ilova ko'riladi", () => appDecision({ name: "b", verified: true, scopes: ["Mail.Send"], lastUsedDays: 1, newSourceIp: true }) === "korib-chiqish");
```

Mashq qoidasi sodda. Haqiqiy triage'da tasdiqlangan nashriyot hisobi ham buzilishi mumkinligi va ilova egasining tushuntirishi hisobga olinadi.

## Qachon qo'llamaslik kerak

- **Hamma ilovani ommaviy o'chirmang:** ish jarayonlari to'xtaydi va foydalanuvchilar ko'rinmas yo'l izlaydi. Avval egasi va ehtiyojni aniqlang.
- **Foydalanuvchi consent'ini yopib, muqobil yo'l qoldirmay qo'ymang:** so'rov oqimi va javob muddati bo'lsin.
- **Balni hukm o'rniga ishlatmang:** u navbat tartibi.
- **Boshqa tenant yoki shaxsiy hisobdagi ma'lumotni ruxsatsiz ko'rmang:** tekshiruv vakolat doirasida bo'lsin.
- **Pochta mazmunini zarur bo'lmasa o'qimang:** shaxsiy ma'lumot haqidagi O'RQ-547 talablari tekshiruvga ham tegishli.

## Amalda nima qilish kerak

1. Barcha ulangan ilovalar ro'yxatini chiqaring, har biriga ega tayinlang.
2. Keng scope'li, application ruxsatli va uzoq ishlatilmaganlarni birinchi ko'ring.
3. Consent siyosatini cheklang va admin consent oqimini yoqing.
4. Yangi consent, ayniqsa keng scope bilan, alert bo'lsin.
5. Playbook'da disable, grant o'chirish, token bekor qilish va ta'sirni tekshirish tartibi yozilsin va sinalsin.
6. Har chorakda inventarni qayta ko'rib chiqing.

## Xulosa

- Uchinchi tomon ilovasi parolsiz va MFA so'ramasdan ma'lumotga kira oladi.
- Xavf avvalo scope kengligida; tasdiqlangan nashriyot buni yo'qotmaydi.
- Disable, grant olib tashlash va refresh token bekor qilish birga qilinadi; parol almashtirish yetarli emas.
- Inventar va consent siyosati hodisadan oldingi himoya.
- Bu dars identity va cloud modulini yakunlaydi; keyingisida threat intelligence boshlanadi.
