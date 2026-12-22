---
n: 53
slug: default-parollar
title: "Standart va takroriy parollar: inventar va xavf"
summary: "Vendor standart paroli (CWE-1392, T1078.001) va takroriy parol: nega ular eng arzon kirish yo'li, qanday inventarizatsiya qilinadi va qanday isbot yetarli. Laboratoriyada FleetPanel admin paneli bitta hujjatdagi parol bilan ochiladi, tuzsiz hash'lar takrorni ko'rsatadi, bitta odam ikki tizimda bir parol ishlatadi. Tuzatish: almashtirish, yopish, Windows LAPS, gMSA, password manager va egasi aniq inventar."
duration: 50
sources:
  - id: attack-t1078-001
    note: "Default Accounts: OS ichidagi Guest va Administrator, ishlab chiqaruvchi yoki provayder qo'ygan akkauntlar, AWS root kabi misollar"
  - id: cwe-1392
    note: "Use of Default Credentials zaiflik turi"
  - id: ms-laps
    note: "Windows LAPS har qurilmaning mahalliy administrator parolini avtomatik boshqaradi va almashtiradi, AD yoki Entra ID'da saqlaydi; DSRM paroli ham"
  - id: cis-controls
    note: "Control 5 Account Management: akkauntlar inventari va boshqaruvi"
quiz:
  - q: "Ichki sinov paneli 198.51.100.40 da ochiq. Siz hujjatdagi standart parol bilan bir marta kirishingiz mumkinmi?"
    options:
      - "Ha: ochiq turgan panelga hujjatdagi standart parol bilan kirish ruxsatsiz hisoblanmaydi, chunki parol ommaviy"
      - "Ha, faqat egasi mijozligi tasdiqlangan va RoE bunday sinovni qamrasa: dalil yozib, hech narsani o'zgartirmaysiz"
      - "Yo'q: RoE autentifikatsiya sinovini qamrasa ham, standart parolni pentest davomida sinash taqiqlanadi"
      - "Ha, keyin barcha sozlamalarni ko'rib chiqib, ta'sirni to'liq isbotlasangiz, buning uchun RoE shart emas"
    answer: 1
    explain: "Standart parol bilan kirish ham tizimga kirishdir va ruxsat talab qiladi. Ruxsat bo'lsa, bitta urinish va minimal dalil yetarli; ichida yurish scope va zarurat doirasidan tashqari."
  - q: "Ikki akkauntning NT hash qiymati bir xil. Bundan nima xulosa qilinadi?"
    options:
      - "Parollari bir xil: NT hash tuzsiz"
      - "Egasi bir xil: bitta foydalanuvchi"
      - "Hash funksiyasida to'qnashuv bo'lgan"
      - "Parollar zaif, lekin ular har xil"
    answer: 0
    explain: "Tuzsiz sxemada bir xil kirish bir xil chiqish beradi. Bu kimga tegishli ekanini yoki zaifligini isbotlamaydi, faqat tenglikni ko'rsatadi."
  - q: "Nima uchun AD dagi NT hash va panel dagi MD5 ni solishtirib takrorni topib bo'lmaydi?"
    options:
      - "MD5 panelda tuz bilan, NT hash esa AD da tuzsiz saqlanadi, farq faqat shu tuzda, xolos"
      - "AD hash'larini audit paytida ham o'qib bo'lmaydi, shuning uchun solishtirishga qiymat yo'q"
      - "Takroriy parol bitta tizim ichida ma'noga ega, ikki tizim orasida u xavf tug'dirmaydi"
      - "Algoritmlar turli: bir parol turli qiymat beradi, takror parol ma'lum bo'lsa ko'rinadi"
    answer: 3
    explain: "Turli algoritm natijalari solishtirilmaydi. Takrorni password manager, yagona kirish (SSO) va yangi parol o'rnatishda blocklist bilan oldini olish osonroq."
  - q: "Barcha ish stansiyalarida mahalliy administrator paroli bir xil. Eng mos tavsiya qaysi?"
    options:
      - "Parolni ancha uzunroq va murakkabroq qilib, hamma stansiyaga qayta yozish"
      - "Mahalliy administrator akkaunti nomini barcha stansiyada o'zgartirish"
      - "Windows LAPS: har qurilmaga alohida, avtomatik almashadigan, cheklangan parol"
      - "Yagona parolni himoyalangan jadvalda saqlab, uni har chorakda yangilash"
    answer: 2
    explain: "Muammo uzunlikda emas, umumiylikda: bitta qurilma buzilsa, qolganlari ochiladi. LAPS har qurilmaga alohida parol beradi va kirishni boshqaradi."
  - q: "Standart parol topilgan panel bo'yicha hisobotda nima yozilishi KERAK EMAS?"
    options:
      - "Panel manzili, mahsulot nomi va versiyasi"
      - "Kirilgan vaqt, manba manzili va akkaunt nomi"
      - "Tuzatish tavsiyasi va retest o'tish mezoni"
      - "Ochiq matnli parol va mijoz ma'lumotlari"
    answer: 3
    explain: "Dalil parolni yoki shaxsiy ma'lumotni ko'paytirmasligi kerak. Vendor hujjatida yozilgan standart qiymatga havola yetarli."
  - q: "Service akkaunt paroli 6 yildan beri o'zgarmagan va uch serverda ishlatiladi. Qaysi yo'l to'g'ri?"
    options:
      - "gMSA yoki vault boshqaradigan uzun tasodifiy sir, har xizmatga alohida va egasi bilan"
      - "Mas'ul xodim parolni har 30 kunda qo'lda almashtirib, uch serverga o'zi yozib chiqsin"
      - "Akkauntni domain admin qilib, parolini faqat ikki kishi biladigan qilib yashirish"
      - "O'zgartirmaslik: xizmat to'xtashi mumkin, eski parol esa ishlashini allaqachon isbotlagan"
    answer: 0
    explain: "Xizmat paroli odam eslashi shart emas: avtomatik boshqaruv (gMSA yoki vault) eng kam xato. Imtiyozni oshirish xavfni kattalashtiradi."
task:
  title: "Akkaunt inventari xavfi"
  lang: ts
  prompt: |
    `risk(a)` funksiyasini yozing. `a` - `{ defaultPassword, sharedWith, privileged, exposed }`: `defaultPassword` vendor paroli almashtirilmaganmi, `sharedWith` shu parolni ishlatadigan boshqa tizimlar soni, `privileged` admin huquqi, `exposed` internetdan yetiladimi. Qoida (kursning o'quv modeli, standart emas): standart parol va (`exposed` yoki `privileged`) bo'lsa `"critical"`; standart parol boshqa holatda `"high"`; `sharedWith > 0` va `privileged` bo'lsa `"high"`; `sharedWith > 0` bo'lsa `"medium"`; aks holda `"ok"`.
  starter: |
    type A = { defaultPassword: boolean; sharedWith: number; privileged: boolean; exposed: boolean };
    function risk(a: A): "critical" | "high" | "medium" | "ok" {
      // TODO: standart parol birinchi, keyin takroriy parol
      return a.defaultPassword ? "high" : "ok";
    }
    console.log(risk({ defaultPassword: true, sharedWith: 0, privileged: true, exposed: true }));
  solution: |
    type A = { defaultPassword: boolean; sharedWith: number; privileged: boolean; exposed: boolean };
    function risk(a: A): "critical" | "high" | "medium" | "ok" {
      if (a.defaultPassword) return a.exposed || a.privileged ? "critical" : "high";
      if (a.sharedWith > 0) return a.privileged ? "high" : "medium";
      return "ok";
    }
    console.log(risk({ defaultPassword: true, sharedWith: 0, privileged: true, exposed: true }));
  solutionNotes: |
    - Standart parol ommaga ma'lum qiymat, shuning uchun u birinchi shoxobcha.
    - Yetiluvchanlik va imtiyoz oqibatni oshiradi.
    - Takror alohida xavf: bitta joydagi sizish boshqalarga tarqaladi.
    - Real hisobotda biznes ta'sirini ham qo'shing: bu soddalashtirilgan ustuvorlik.
  checklist:
    - "Standart parol takrordan oldin baholanadi"
    - "Imtiyoz va yetiluvchanlik darajani oshiradi"
    - "Takror imtiyozli akkauntda yuqori"
    - "Muammo yo'q holat \"ok\""
---
## Muammo

Avtopark MChJ'da uch yil oldin GPS qurilmalarini sinash uchun `dev-panel.avtopark.test` ko'tarilgan. Loyiha tugagan, panel qolgan, admin paroli o'rnatilgan paytdagicha: ishlab chiqaruvchi hujjatidagi qiymat. Ayni paytda bir admin ikki tizimda bitta parolni ishlatadi, ikki xodim esa bir xil mavsumiy parol tanlagan.

Bu yerda zaiflikni "topish" kerak emas: standart parol hujjatda yozilgan. Muammo inventar yo'qligida: hech kim bunday panel borligini va kim javobgarligini bilmaydi.

## Asosiy g'oya

**Standart parol** - ishlab chiqaruvchi, provayder yoki o'rnatish skripti qo'ygan, hammaga ma'lum boshlang'ich qiymat. CWE uni `CWE-1392` (Use of Default Credentials) deb ataydi. ATT&CK bunday akkauntlardan foydalanishni `T1078.001` (Default Accounts) deb tasniflaydi: bunga OS ichidagi Guest va Administrator, qurilma yoki ilovadagi zavod akkauntlari, cloud'dagi root kabi akkauntlar ham kiradi. Bunday kirishda hujumchi "qonuniy" akkaunt ishlatadi, shuning uchun exploit imzosiga tayangan himoya jim qoladi.

**Takroriy parol** - bir xil sir bir necha akkaunt yoki tizimda. Xavfi tarqalishda: eng zaif tizimdan olingan parol eng muhim tizimni ham ochadi. Uch turi bor:

- bitta odamning tizimlar bo'ylab bir xil paroli;
- turli odamlarning bir xil oson paroli (mavsum va yil);
- bir xil texnik sir: barcha kompyuterlarda bitta mahalliy admin paroli, bir nechta xizmatda bitta service parol.

CIS Controls'ning 5-bandi (Account Management) akkauntlarni inventarlash va boshqarishni alohida nazorat sifatida ajratadi. Amaliy inventar ustunlari: tizim, akkaunt, turi (odam, xizmat, zavod), imtiyoz, egasi, parol qanday boshqariladi (qo'lda, LAPS, gMSA, vault), oxirgi almashtirilgan sana, internetdan yetiladimi.

### Nega parolni o'qimasdan ham topiladi

Standart parol uchun hujjat bo'lsa, bitta nazoratli urinish kifoya. Tuzsiz saqlash sxemasida (NT hash, oddiy MD5) bir xil parol bir xil hash beradi, shuning uchun takror lug'atsiz ham ko'rinadi. Tuzli sxemada bu yo'l ishlamaydi va ish parolni bilish yoki parol o'rnatish paytidagi tekshiruvga qoladi (48-darsdagi farq).

## Chuqurroq: inventar va tuzatish usullari

**Manbalar.** Aktiv inventari (15-dars), versiya aniqlash va banner'lar (22-dars), mijoz CMDB'si, o'rnatish hujjatlari, cloud resurslar ro'yxati, printer, kamera, kommutator va boshqa qurilmalar ro'yxati. Banner'da mahsulot nomi ko'rinsa, ishlab chiqaruvchi hujjatidan standart akkaunt bor-yo'qligini qarang. Internetdan tasodifiy "standart parollar ro'yxati" ko'chirib ko'r-ko'rona sinash lockout'ga olib keladi va ruxsatdan tashqariga chiqadi.

**Mahalliy administrator: Windows LAPS.** Bu Windows imkoniyati har qurilmaning mahalliy administrator parolini avtomatik almashtiradi va AD yoki Microsoft Entra ID'da saqlaydi, o'qishni cheklash mumkin. Domain controller'da DSRM parolini ham boshqaradi. Natijada bitta stansiyadan olingan parol qo'shnisini ochmaydi (62-darsda tiering bilan bog'liqligi).

**Xizmat akkauntlari.** Odam eslashi shart bo'lmagan sirlar uzun va tasodifiy bo'lsin, iloji bo'lsa gMSA (60-dars). Bitta sir bitta xizmatga.

**Qurilma va panellar.** Birinchi kirishda majburiy almashtirish, boshqaruv interfeysini alohida tarmoqqa olish, ishlatilmayotganini o'chirish. "Parolni almashtirdik" yetarli emas: panelning o'zi kerakmi degan savol birinchi.

**Odamlar.** Password manager, imkon bo'lsa SSO, yangi parol o'rnatishda sizgan va oson parollar blocklist'i (NIST SP 800-63B-4; 49-darsda). Davriy majburiy almashtirish takrorni kamaytirmaydi: odamlar oxirgi raqamni o'zgartiradi.

**Cloud va platforma akkauntlari.** Zavod akkaunti faqat qurilmada bo'lmaydi: AWS root foydalanuvchisi va Kubernetes default service account ham ATT&CK ta'rifidagi misollar orasida. Ularda savol paroldan kengroq: kim ishlatadi, MFA bormi, kalitlari bormi va faoliyati kuzatiladimi (65-71 darslar). Inventarga "o'rnatilgan akkaunt" ustunini qo'shing, aks holda bunday akkauntlar hech kimning ro'yxatiga tushmaydi.

**Cheklov.** Tuzsiz hash'larni guruhlash faqat bitta algoritm va bitta baza ichida ishlaydi. Turli tizimlar orasidagi takrorni ko'rish uchun parolni bilish kerak, shuning uchun hisobotda "tekshirilmadi" degan qatorni ochiq qoldiring.

**Dalil darajasi.** Standart akkaunt haqida uch xil gap aytish mumkin va ularni aralashtirmang. "Mahsulot hujjatida standart akkaunt bor" - bu faqat taxmin, chunki o'rnatishda o'zgartirilgan bo'lishi mumkin. "Akkaunt mavjud va o'chirilmagan" - konfiguratsiya yoki akkaunt ro'yxati bilan tasdiqlanadi, parol haqida hech narsa demaydi. "Hujjatdagi qiymat qabul qilindi" - faqat ruxsat etilgan urinish yoki egasining o'zi tekshirishi bilan tasdiqlanadi. Ruxsat bo'lmasa, mijoz administratoridan panelga o'zi kirib ko'rishini so'rash ham yaxshi dalil: siz natijani va vaqtni yozasiz, parolni ko'rmaysiz.

**Darajani qanday asoslash.** Uch savolga javob bering: kim yeta oladi (internet, ofis tarmog'i, faqat boshqaruv segmenti), akkaunt nima qila oladi (o'qish, sozlash, buyruq ishlatish) va orqasida qanday ma'lumot yoki tizim bor. GPS paneli internetdan yetilsa va mashinalar joylashuvini ko'rsatsa, ta'sir faqat bitta serverda tugamaydi: haydovchilarning shaxsga doir ma'lumoti va kompaniya operatsiyasi ham jalb qilinadi. Shu uchta javobni hisobotga yozsangiz, mijoz darajaga e'tiroz bildirsa, muhokama raqam emas, fakt ustida boradi.

### Parolni buzmasdan almashtirish

Takroriy texnik sirni almashtirish oddiy bandga o'xshaydi, lekin amalda xizmatni to'xtatishi mumkin: eski parol qaysi skript, vazifa va konfiguratsiya faylida yozilgani noma'lum. Tavsiyani shu tartibda bering:

1. Sirni ishlatadigan hamma joyni aniqlash: xizmatlar, rejalashtirilgan vazifalar, ulanish satrlari, zaxira skriptlari.
2. Har xizmatga alohida akkaunt va sir yaratish, imtiyozni kerakli minimumga tushirish.
3. Sirni vault yoki gMSA orqali berish, faylga ochiq yozishni tugatish (14-darsdagi secret scanning shu joyda yordam beradi).
4. Xizmatlarni bittadan ko'chirish, har birini tekshirish.
5. Eski akkauntni avval o'chirmasdan bloklash, loglarda unga urinish bor-yo'qligini kuzatish, keyin olib tashlash.

Beshinchi band ikki tomonlama foydali: unutilgan iste'molchi ham, begona foydalanuvchi ham eski akkauntga urinib o'zini ko'rsatadi.

### Takrorni oldindan to'xtatish

Takrorni keyin topishdan ko'ra, parol o'rnatilayotgan paytda rad etish arzon. Yangi parol sizgan va oson qiymatlar ro'yxati bilan, kompaniya va mahsulot nomlari bilan solishtiriladi: `Avtopark2025` kabi qiymat shu bosqichda to'xtaydi. Bu tekshiruv ikki odam bir xil parol tanlashining eng keng tarqalgan sababini yo'qotadi, lekin bir odamning turli tizimlardagi takrorini ko'rmaydi: unga password manager va yagona kirish javob beradi.

## Misol: standart va takroriy parolni tekshirish

> **Ta'lim maqsadida.** Standart parol bilan kirish va mijoz bergan hash eksportini tekshirish faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda ularni egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish 278-2 (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Laboratoriyada `dev-panel` FleetPanel 2.3.1 (o'ylab topilgan mahsulot), uning hujjatida standart akkaunt bor. `checkDefaults` faqat shu hujjatdagi qiymatni bir marta sinaydi.

```pt run
const lab = pt.lab();
const h = lab.host("dev-panel.avtopark.test");
console.log(`${h.name}, ${h.publicIp}: ${h.role}`);
console.log(JSON.stringify(lab.auth.checkDefaults("fleetpanel")));
for (const e of lab.eng.events({ source: "web" })) console.log(e.time, e.host, e.src, e.data.user, e.data.status);
```

```text
dev-panel.avtopark.test, 198.51.100.40: sinov uchun ochib qo'yilgan admin panel (unutilgan)
{"service":"fleetpanel","tested":1,"vulnerable":["admin"]}
2026-03-02 09:00 dev-panel.avtopark.test 10.20.99.5 admin 200
```

Bitta urinish, bitta `200` javobi. Server tomonida bu oddiy muvaffaqiyatli kirish: xato to'lqini ham, bloklanish ham yo'q. Shuning uchun standart akkauntga muvaffaqiyatli kirishni o'z qoidasi bilan kuzatish kerak. Kirgandan keyin biz panel ichida hech narsa ochmaymiz va o'zgartirmaymiz: kirishning o'zi isbot.

Endi takror. Mijoz AD va FleetPanel hash eksportlarini berdi.

```pt run
const lab = pt.lab();
for (const store of ["ad", "fleetpanel"] as const) {
  const groups: Record<string, string[]> = {};
  for (const d of lab.auth.dump(store)) (groups[d.hash] ??= []).push(d.user);
  const same = Object.values(groups).filter((g) => g.length > 1);
  console.log(`${store}: bir xil hash guruhlari ${JSON.stringify(same)}`);
}
const r = lab.auth.audit({ store: "all" });
for (const x of r.reuse) console.log("takror:", x.users.join(" + "), "-", x.how);
```

```text
ad: bir xil hash guruhlari [["n.yusupova","b.aliyev"]]
fleetpanel: bir xil hash guruhlari []
takror: ad:n.yusupova + ad:b.aliyev - bir xil tuzsiz hash
takror: ad:s.tursunov + fleetpanel:s.tursunov - topilgan parollar bir xil
```

Hash guruhlash bitta tizim ichidagi takrorni ko'rsatdi: ikki xodimda bir xil parol. Tizimlar oralig'idagi takror (`s.tursunov`) faqat audit ikkala joyda ham parolni topgani uchun ko'rindi: algoritmlar turli, hash'lar solishtirilmaydi. Hisobotda parolning o'zi emas, faqat akkaunt juftligi yoziladi.

```pt run
const lab = pt.lab();
lab.auth.checkDefaults();
lab.auth.audit({ store: "all" });
const f = lab.auth.findings().filter((x) => x.category === "default-credentials" || x.title === "Takroriy parollar");
for (const x of f) console.log(`${x.severity} | ${x.title}\n  aktiv: ${x.asset}`);
```

```text
critical | fleetpanel: vendor standart paroli o'zgartirilmagan
  aktiv: dev-panel.avtopark.test
medium | Takroriy parollar
  aktiv: ad:corp.avtopark.test, dev-panel.avtopark.test
```

Standart parol `critical`: panel ochiq IP'da va admin huquqli. Takror `medium`, lekin `s.tursunov` holatida uni yuqoriroq baholash uchun asos bor: bir tizimi admin paneli. Avtomatik daraja boshlang'ich taxmin, yakuniy darajani biznes konteksti belgilaydi.

### Mashq: inventar xavfi

```pt run
type A = { defaultPassword: boolean; sharedWith: number; privileged: boolean; exposed: boolean };
function risk(a: A): "critical" | "high" | "medium" | "ok" {
  // TODO: standart parol birinchi, keyin takroriy parol
  return a.defaultPassword ? "high" : "ok";
}
console.log(risk({ defaultPassword: true, sharedWith: 0, privileged: true, exposed: true }));
```

```pt test
const a = (defaultPassword: boolean, sharedWith: number, privileged: boolean, exposed: boolean) => ({ defaultPassword, sharedWith, privileged, exposed });
check("internetdagi admin standart parol kritik", () => risk(a(true, 0, true, true)) === "critical");
check("ichki, imtiyozsiz standart parol yuqori", () => risk(a(true, 0, false, false)) === "high");
check("imtiyozli takror yuqori", () => risk(a(false, 2, true, false)) === "high");
check("oddiy takror o'rta", () => risk(a(false, 1, false, true)) === "medium");
check("noyob parol ok", () => risk(a(false, 0, true, true)) === "ok");
check("laboratoriya paneli kritik", () => {
  const lab = pt.lab();
  const def = lab.auth.checkDefaults().vulnerable.length > 0;
  return risk(a(def, 0, true, !!lab.host("dev-panel.avtopark.test").publicIp)) === "critical";
});
```

Uch blokning natijasini bitta inventar jadvaliga yig'ish keyingi qadamni belgilaydi:

| Tizim | Akkaunt | Holat | Egasi | Keyingi qadam |
|---|---|---|---|---|
| FleetPanel | `admin` | standart qiymat qabul qilindi | aniqlanmagan | bugun almashtirish, panelni yopish |
| AD | `n.yusupova`, `b.aliyev` | bir xil parol | IT | almashtirish, blocklist |
| AD va FleetPanel | `s.tursunov` | ikki tizimda bir parol | IT | alohida parollar, panelga SSO |

"Egasi aniqlanmagan" qatorining o'zi topilma. Egasi yo'q tizimni hech kim yangilamaydi, loglarini o'qimaydi va o'chirishga qaror qilmaydi. Hisobotda har qatorga mas'ul lavozim va muddat yozilmaguncha, tavsiya bajarilmay qolishi ehtimoli yuqori.

Kirish logini o'tgan davr uchun ko'rish ham hisobot tavsiyasiga kiradi. Standart parol qancha vaqtdan beri ishlab turgani noma'lum bo'lsa, "faqat biz kirganmiz" deb taxmin qilib bo'lmaydi. Mijozdan panelning muvaffaqiyatli kirishlar tarixini, manbalari bilan, va panel orqali o'zgartirilgan sozlamalarni tekshirishni so'rang. Log saqlanmagan bo'lsa, buning o'zini alohida topilma qilib yozing: hodisani na tasdiqlash, na inkor etish mumkin.

## Qachon qo'llamaslik kerak

**Uchinchi tomon qurilmasi.** Provayder router'i, ijaradagi server yoki SaaS paneli mijozniki bo'lmasligi mumkin. Egasi tasdiqlanmaguncha bitta urinish ham qilmang.

**OT va IoT qurilmalarida ko'r-ko'rona urinish.** Ba'zi qurilmalar bir necha xato urinishdan keyin bloklanadi yoki qayta yuklanadi. Avval hujjat va egasi bilan kelishing.

**Ichkariga kirib davom etish.** Standart parol ishlagani isbotlandi. Sozlamalarni ko'rish, fayl yuklash, boshqa tizimlarga o'tish yangi amal va yangi ruxsat. Kritik topilmani darhol aloqa nuqtasiga yetkazing, hisobotni kutmang.

**Parolni o'zingiz almashtirib qo'yish.** Bu holatni o'zgartirish (278-4) va egasini tizimdan chiqarib qo'yishi mumkin. Almashtirishni mijoz qiladi.

**"Ichki tarmoqda, demak xavfi past" degan xulosa.** Ichki panel bitta buzilgan stansiyadan yetiladi.

## Himoyachi nuqtai nazaridan

Aniqlash:

1. Standart va zavod akkaunt nomlariga (`admin`, `root`, `Administrator`) muvaffaqiyatli kirish, ayniqsa kutilmagan manbadan.
2. Boshqaruv interfeyslariga internetdan har qanday kirish.
3. Bitta manbadan turli tizimlarga bir xil akkaunt nomi bilan kirishlar ketma-ketligi.
4. Mahalliy admin bilan stansiyalar orasida tarmoq logon'i (`4624`, `LogonType` 3).

Tuzatish tartibi: standart parolni bugun almashtirish va panelni internetdan yopish; kirish loglarini o'tgan davr uchun ko'rib chiqish (kimdir bundan oldin kirganmi); takroriy parollarni almashtirish; mahalliy admin uchun LAPS; xizmat akkauntlari uchun gMSA yoki vault; inventarni egasi bilan davriy yangilash.

Hisobotga: tizim, akkaunt nomi, dalil vaqti va manbasi, "vendor hujjatidagi standart qiymat bilan kirildi" jumlasi (parolning o'zisiz), ichkarida amal bajarilmagani, tuzatish va retest mezoni: standart qiymat bilan urinish rad etiladi va panel tashqi manbadan yetib bo'lmaydi.

O'lchov ham qo'ying: inventardagi egasi aniq akkauntlar ulushi, standart qiymati almashtirilmagan tizimlar soni va LAPS yoki gMSA bilan boshqarilayotgan akkauntlar ulushi. Bu raqamlar har chorakda ko'rilsa, yangi o'rnatilgan panel yoki qurilma unutilmaydi. Yangi tizimni ishga tushirish tekshiruv ro'yxatiga "standart akkaunt almashtirildi yoki o'chirildi" bandini qo'shish keyingi auditdagi shu topilmaning oldini oladi.

## Xulosa

- Standart parol ommaga ma'lum qiymat: topish emas, inventar muammosi.
- Bitta nazoratli urinish va minimal dalil yetarli; ichkarida davom etilmaydi.
- Tuzsiz hash'lar takrorni bitta baza ichida ko'rsatadi, tizimlararo takror uchun boshqa yo'l kerak.
- LAPS, gMSA, vault va password manager takrorning turli turlarini yopadi.
- Har akkauntga egasi va boshqaruv usuli yozilgan inventar bo'lmasa, muammo qaytadi.
