---
n: 93
slug: retest
title: "Retest va tuzatishni tekshirish"
summary: "Tuzatilgan deb aytilgan topilmani dalil bilan tekshirish: retest ko'lami, asl sinovni aynan takrorlash, fixed, partial, not-fixed, risk-accepted va not-tested holatlari, barqaror topilma kaliti, variant va regressiyani qidirish, PCI DSS 11.4.4 talabi va retest xati. Laboratoriyada app01 konfiguratsiya auditi, egasi bajargan tuzatishlar va retest jadvali; holatni aniqlash mashqi."
duration: 50
sources:
  - id: nist-800-115
    note: "8.3-bo'lim: tuzatish choralarini sinash, konfiguratsiya boshqaruvi orqali kelishish, bajarilganini audit yoki qayta sinov bilan tasdiqlash; tekshirish asl sinov aynan takrorlanganda mumkin; keyingi sinovda yangi zaifliklar chiqishi mumkin"
  - id: pci-dss
    note: "PCI DSS v4.0 11.4.4 (SAQ D matni bo'yicha): pentestda topilgan ekspluatatsiya qilinadigan zaifliklar risk bahosiga ko'ra tuzatiladi va tuzatishni tasdiqlash uchun pentest takrorlanadi"
  - id: ptes-reporting
    note: "Report Structure bo'limi: hisobot turli auditoriya uchun tuziladi; retest natijasini shu hisobot topilmalari va id'lariga bog'lab berish kurs tavsiyasi"
quiz:
  - q: "Dasturchi \"tuzatdim\" deb yozdi, lekin o'zgarish havolasi ham, qayta tekshiruv ham yo'q. Retest jadvalida qaysi holat to'g'ri?"
    options:
      - "fixed: dasturchi o'zi kodni eng yaxshi biladi"
      - "not-tested: da'vo dalil emas, tekshirilmaguncha yopilmaydi"
      - "not-fixed: dalil yo'q bo'lsa, demak zaiflik bor"
      - "risk-accepted: tekshirishga vaqt yo'q"
    answer: 1
    explain: "Tekshiruvsiz da'vo na yopilganini, na ochiqligini isbotlaydi. not-fixed faqat zaiflik haqiqatan kuzatilganda yoziladi, risk-accepted esa risk egasining yozma qarori."
  - q: "Retestda asl topilmani tekshirish uchun qaysi yondashuv to'g'ri?"
    options:
      - "Skanerning boshqa profilini ishlatish, shunda yangi narsa ham chiqadi"
      - "Faqat versiya raqamini solishtirish"
      - "Mijoz yuborgan skrinshotni hisobotga qo'shish"
      - "Asl sinovni bir xil pozitsiya, akkaunt, shart va usul bilan takrorlash, keyin variantlarni qarash"
    answer: 3
    explain: "NIST SP 800-115: tuzatishni tasdiqlash uchun asl sinovning aynan nusxasi kerak. Boshqa usul zaiflik yo'qligini emas, sizning sinovingiz uni ko'rmaganini ko'rsatishi mumkin."
  - q: "Zaiflik 10 ta serverda topilgan edi. Retestda 9 tasida yo'q, bittasida bor. Holat nima?"
    options:
      - "fixed, chunki 90 foiz tuzatildi"
      - "not-fixed, chunki tuzatish umuman ishlamagan"
      - "partial: topilma yopilmaydi, qolgan server aniq ko'rsatiladi"
      - "Qolgan server uchun yangi id bilan yangi topilma, eskisi yopiladi"
    answer: 2
    explain: "Id o'zgarmaydi, ta'sirlangan aktivlar alohida belgilanadi (89-dars). Yopilgan deyish qolgan serverni unutishga olib keladi."
  - q: "Retest vaqtida vosita topilma id'larini qaytadan raqamladi: avvalgi SECRET-01 endi boshqa faylga ishora qiladi. Nega bu xavfli va yechim nima?"
    options:
      - "Id bilan solishtirish boshqa muammoni yopilgan yoki ochiq deb ko'rsatadi; aktiv va sarlavha kabi barqaror kalit bilan solishtirish kerak"
      - "Xavfli emas, id faqat tartib raqami"
      - "Yechim: retestda id ustunini o'chirib tashlash"
      - "Yechim: skaner natijasini umuman ishlatmaslik"
    answer: 0
    explain: "Skaner har ishga tushishda raqam berishi mumkin. Hisobotdagi id o'zgarmaydi, moslashtirish esa topilmaning mazmuniy belgisi (aktiv, joy, tekshiruv turi) bo'yicha qilinadi."
  - q: "Retest paytida mijoz yangi ochilgan subdomainni ham tekshirishni so'raydi. Nima qilasiz?"
    options:
      - "Tekshirasiz, retest ham o'sha mijozniki"
      - "Faqat passiv emas, to'liq skan qilasiz"
      - "Rad etasiz va boshqa hech narsa demaysiz"
      - "Retest ko'lami asl topilmalar ekanini aytib, yangi aktiv uchun yozma qo'shimcha va scope kelishuvini so'raysiz"
    answer: 3
    explain: "Retest ruxsati cheklangan. Yangi nishon yangi ruxsat talab qiladi (3-dars)."
  - q: "`risk-accepted` holati `fixed` dan nimasi bilan farq qiladi?"
    options:
      - "Zaiflik mavjud bo'lib qoladi; risk egasi asos, kompensatsion nazorat va qayta ko'rish sanasi bilan qabul qilgan"
      - "Farqi yo'q, ikkalasi ham ochiq ro'yxatdan chiqadi"
      - "U faqat past darajali topilmalarga qo'llanadi"
      - "Uni pentester o'z qarori bilan qo'yadi"
    answer: 0
    explain: "Qabul qilingan risk tuzatish emas. Uni pentester emas, risk egasi yozma qabul qiladi (90-dars)."
task:
  title: "Retest holatini aniqlash"
  prompt: |
    `status(c)` funksiyasini yozing. U bitta topilma bo'yicha retest ma'lumotini oladi va holatni qaytaradi. Qoidalar **shu tartibda** tekshiriladi:

    1. `accepted` (risk egasining yozma qarori) true bo'lsa: `"risk-accepted"`.
    2. `sameMethod` false bo'lsa yoki `checked` 0 bo'lsa: `"not-tested"`.
    3. `vulnerable` 0 bo'lsa va `checked` `total` ga teng bo'lsa: `"fixed"`.
    4. `vulnerable` 0 bo'lsa (lekin hammasi tekshirilmagan): `"not-tested"`.
    5. `vulnerable` `checked` ga va `checked` `total` ga teng bo'lsa: `"not-fixed"`.
    6. Aks holda: `"partial"`.

    `total` - ta'sirlangan aktivlar soni, `checked` - retestda tekshirilganlari, `vulnerable` - tekshirilganlar ichida hanuz zaiflari.
  lang: ts
  starter: |
    type Check = { total: number; checked: number; vulnerable: number; sameMethod: boolean; accepted?: boolean };

    function status(c: Check): string {
      // TODO: tekshirilmagan aktivlar va usul farqi hisobga olinmagan
      return c.vulnerable === 0 ? "fixed" : "not-fixed";
    }

    console.log(status({ total: 3, checked: 3, vulnerable: 1, sameMethod: true }));
    console.log(status({ total: 3, checked: 0, vulnerable: 0, sameMethod: true }));
  solution: |
    type Check = { total: number; checked: number; vulnerable: number; sameMethod: boolean; accepted?: boolean };

    function status(c: Check): string {
      if (c.accepted) return "risk-accepted";
      if (!c.sameMethod || c.checked === 0) return "not-tested";
      if (c.vulnerable === 0) return c.checked === c.total ? "fixed" : "not-tested";
      if (c.vulnerable === c.checked && c.checked === c.total) return "not-fixed";
      return "partial";
    }

    console.log(status({ total: 3, checked: 3, vulnerable: 1, sameMethod: true }));
    console.log(status({ total: 3, checked: 0, vulnerable: 0, sameMethod: true }));
  solutionNotes: |
    - Nol zaif aktiv faqat hammasi tekshirilgan bo'lsa "fixed": tekshirilmagan server haqida hech narsa bilmaysiz.
    - Boshqa usul bilan olingan "topilmadi" asl zaiflik yo'qligini isbotlamaydi.
    - Hammasi tekshirilmagan, lekin zaiflik kuzatilgan bo'lsa "partial": topilma ochiq, qamrov to'liq emasligi izohda yoziladi.
    - Haqiqiy hisobotda har aktivning holati alohida qator bo'ladi; bitta so'z faqat umumiy xulosa.
  checklist:
    - "accepted boshqa hamma maydondan ustun"
    - "checked 0 bo'lsa yoki usul boshqa bo'lsa not-tested"
    - "hammasi tekshirilmaguncha fixed yo'q"
    - "hammasi zaif bo'lsa not-fixed, aralash bo'lsa partial"
---

## Muammo

Hisobot topshirilganidan olti hafta o'tdi. Mijoz yozadi: "Hammasi tuzatildi, retest qiling va toza hisobot bering, auditorga kerak." Siz tekshirasiz. Bitta fayl ruxsati to'g'rilangan, ikkinchisi faqat ko'chirilgan va yangi joyda yana hammaga o'qiladi. Uchinchi topilma bo'yicha "firewall qoidasi qo'shdik" deyilgan, lekin qoida faqat bitta serverga qo'yilgan. To'rtinchisi haqida umuman javob yo'q.

Retestda ikki xil xato uchraydi. Birinchisi yumshoqlik: da'voga ishonib topilmani yopish. Keyin auditor yoki hujumchi uni ochiq topadi va ishonch yo'qoladi. Ikkinchisi shoshqaloqlik: boshqa usul bilan tekshirib, "topilmadi" deyish. Zaiflik joyida, faqat siz uni ko'rmadingiz. Retest yangi pentest emas: uning savoli tor va aniq. Har bir asl topilma hozir qanday holatda?

## Asosiy g'oya

NIST SP 800-115 tuzatishni bir necha qadamga bo'ladi: chorani avval sinov muhitida sinash, konfiguratsiya boshqaruvi orqali kelishish va tasdiqlatish, keyin bajarish va to'g'ri bajarilganini tekshirish. Tekshirish audit, qayta sinov yoki mas'ullikni hujjat bilan ushlab turish orqali bo'ladi. Hujjatda muhim bir cheklov bor: sinov jamoasi tuzatishni faqat asl sinovning aynan nusxasi bajarilganda tasdiqlay oladi. Texnologiya o'zgarsa, keyingi sinovda yangi zaifliklar ham chiqishi mumkin.

Karta sanoatida bu majburiy: PCI DSS 11.4.4 bo'yicha pentestda topilgan ekspluatatsiya qilinadigan zaifliklar tashkilotning risk bahosiga ko'ra tuzatiladi va tuzatishni tasdiqlash uchun pentest takrorlanadi.

### Holatlar

| Holat | Qachon yoziladi | Ochiqmi |
|---|---|---|
| `fixed` | asl sinov takrorlandi, barcha aktivlarda zaiflik yo'q, dalil bor | Yo'q |
| `partial` | bir qism aktiv yoki bir qism yo'l yopilgan | Ha |
| `not-fixed` | zaiflik avvalgidek kuzatildi | Ha |
| `risk-accepted` | risk egasi yozma qabul qildi | Zaiflik bor, lekin qaror qilingan |
| `not-tested` | tekshirilmadi yoki tekshirib bo'lmadi | Noma'lum, ochiq deb turadi |

`not-tested` alohida holat bo'lishi muhim. Aks holda u jimgina `fixed` ga aylanadi. Vaqtinchalik server o'chirilgan, akkaunt berilmagan yoki mijoz ruxsat oynasini ochmagan bo'lsa, sababini yozing.

### Retest ko'lami va ruxsat

Retest ham faol sinov, demak ruxsat, oyna va manba manzili kerak. PTES pre-engagement'da retest muddatini shartnomaga kiritishni eslatib o'tadi (3-dars). Ko'lam odatda asl topilmalar va ularning aktivlari. Yangi subdomain yoki yangi funksiya retestga avtomatik kirmaydi.

## Chuqurroq: dalil, moslik va variantlar

### Barqaror kalit

Hisobotdagi id (`F-03`) o'zgarmaydi. Lekin vosita natijasidagi raqamlar har ishga tushishda boshqacha chiqishi mumkin: biror topilma yo'qolsa, keyingilarining tartib raqami siljiydi. Shuning uchun moslashtirishni mazmun bo'yicha qiling: aktiv, joy (fayl, endpoint, parametr, port) va tekshiruv turi. Quyidagi laboratoriyada buni kuzatasiz.

### Oldin va keyin dalili

Har yopilgan topilma uchun ikki dalil yonma-yon turadi: asl kuzatuv va retest kuzatuvi, ikkalasi ham sana, pozitsiya va usul bilan. "Endi yo'q" degan bitta gap auditorga hech narsani isbotlamaydi. Masalan, web topilmada asl sinovda boshqa tenant yozuvi qaytgan bo'lsa, retestda o'sha akkaunt va o'sha obyekt id bilan so'rov rad javobi berganini ko'rsating. Shu bilan birga o'z obyektiga so'rov hanuz ishlashini ham yozing: aks holda endpoint umuman o'chib qolgani uchun "tuzatilgan" bo'lib ko'rinishi mumkin. Bu musbat nazorat sinovi retestning eng ko'p unutiladigan qadami.

Retestda tekshiruvning o'zi ishlamagan holatni ajrating. Login muddati o'tgan bo'lsa, barcha so'rov rad etiladi va hammasi "yopilgan" bo'lib chiqadi. Sinov akkaunti kira olishini va oddiy amal bajarilishini avval tekshiring.

### Versiya yetmaydi

Banner versiyasi tuzatilganini isbotlamaydi: distributivlar tuzatishni eski versiyaga backport qiladi (1-dars). Teskarisi ham to'g'ri: yangi paket o'rnatilgan, lekin xizmat qayta ishga tushirilmagan bo'lsa, eski kod xotirada ishlab turadi. Linux'da paket reviziyasi va ishlayotgan jarayonni ikkalasini tekshiring (75-dars).

### Tuzatish va yopish

Vaqtinchalik chora (WAF qoidasi, IP cheklovi) asl sababni yo'qotmaydi. Uni `partial` deb yoki alohida izoh bilan belgilang: WAF olib tashlansa, zaiflik qaytadi. Retestda shu chorani aylanib o'tishga urinish esa asl sinov doirasida va ruxsat etilgan chegarada bo'ladi; kelishilmagan usullarga o'tilmaydi.

Variantlarni ham qarang: tuzatilgan endpoint yonidagi o'xshash endpoint, bitta serverdagi fayl ruxsati to'g'rilangan bo'lsa, shu shablondan yaratilgan boshqa serverlar. Agar variant asl topilmaning bir xil sababidan bo'lsa, u asl topilmaga qo'shiladi; boshqa sabab bo'lsa, yangi topilma va yangi id.

### Regressiya

Tuzatish boshqa narsani buzishi yoki yangi teshik ochishi mumkin. Masalan, skript ruxsatini toraytirib, uni ishga tushiradigan xizmat ishlamay qolishi. Retestda asosiy funksiya ishlashini tizim egasi tasdiqlashi foydali. Tuzatishni qayta ishlab chiqarish mumkin bo'lgan konfiguratsiyaga kiritish (Ansible, image) esa keyingi serverda muammo qaytishining oldini oladi.

### Muddat va qayta sikl

Retest bir martalik bo'lmasligi mumkin. `not-fixed` yoki `partial` chiqsa, mijoz tuzatadi va yana tekshiriladi. Nechta sikl narxga kirishi va so'nggi muddat shartnomada yozilsa, bahs kamayadi. Asl sinovdan juda uzoq vaqt o'tgan bo'lsa, muhit o'zgargan bo'ladi: bunday holda cheklangan retest o'rniga yangi baholash taklif qilinadi.

Retest orasida topilmaning jiddiyligi ham o'zgarishi mumkin: masalan zaiflik KEV katalogiga kirsa yoki servis internetga ochilsa. Bu holda eski bahoni ko'chirmang, yangi faktni ko'rsatib qayta baholang (31 va 90-darslar).

### Retest xati

Retest natijasi alohida qisqa hujjat: asl hisobot versiyasi, tekshirilgan sana va oyna, usul, har topilmaning holati va dalili, tekshirilmaganlar va sababi. "Barcha zaifliklar yo'q" kabi gap yozilmaydi. To'g'risi: "Quyidagi topilmalar ko'rsatilgan sanada takrorlanganda kuzatilmadi".

## Misol: app01 auditini retest qilish

> **Ta'lim maqsadida.** Server konfiguratsiya auditi va uni takrorlash faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda uni faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

### Asl audit va "tuzatildi" da'volari

Laboratoriyada app01 serverini SUID, cron va sirlar bo'yicha tekshiramiz. Keyin tizim egasi ikkita narsani haqiqatan tuzatadi (bu yerda `chmod`, real ishda ularni mijoz bajaradi) va yana ikkitasini "tuzatildi" deb e'lon qiladi. Retest `verify` funksiyasi bilan auditni qaytadan ishga tushiradi va topilmani aktiv va sarlavha bo'yicha qidiradi.

```pt run
const lab = pt.lab();
const host = lab.audit.linux("app01");
const cats = { categories: ["suid", "secrets"] };
const before = host.run(cats).findings;
host.chmod("/usr/bin/find", "755").chmod("/opt/ingest/.env", "600");
const after = host.run(cats).findings;
const key = (f: any) => f.asset + "|" + f.title;
const stillThere = (f: any) => after.some((x: any) => key(x) === key(f));
console.log("oldin: " + before.map((f: any) => f.id).join(", "));
console.log("keyin: " + after.map((f: any) => f.id).join(", "));
const claims: Record<string, "fixed" | "risk-accepted"> = {
  "HOST-APP01-SUID-01": "fixed", "HOST-APP01-SECRET-01": "fixed",
  "HOST-APP01-SECRET-02": "fixed", "HOST-APP01-SUID-02": "risk-accepted",
};
const fixes = before.map((f: any) => ({
  id: f.id, status: claims[f.id] ?? "fixed", verify: () => !stillThere(f),
}));
pt.report.printRetest(pt.report.retest(before, fixes));
```

```text
oldin: HOST-APP01-SUID-01, HOST-APP01-SUID-02, HOST-APP01-SECRET-01, HOST-APP01-SECRET-02
keyin: HOST-APP01-SUID-01, HOST-APP01-SECRET-01
 id                   | jiddiylik | holat         | izoh
----------------------+-----------+---------------+-------------------------------------
 HOST-APP01-SUID-01   | critical  | fixed         | qayta tekshiruv o'tdi
 HOST-APP01-SECRET-01 | high      | fixed         | qayta tekshiruv o'tdi
 HOST-APP01-SECRET-02 | high      | not-fixed     | qayta tekshiruvda zaiflik hanuz bor
 HOST-APP01-SUID-02   | high      | risk-accepted |
Ochiq qolgan: HOST-APP01-SECRET-02
```

Avval ikki qatorga qarang. Ikkinchi auditda `HOST-APP01-SECRET-01` id'si yana bor, lekin u endi boshqa faylga (`.bash_history`) ishora qiladi: `.env` yopilgach, qolgan sir birinchi raqamni oldi. Id bo'yicha solishtirsangiz, `.env` ochiq va tarix fayli yopilgan degan ikki xato xulosa chiqaradingiz. Barqaror kalit buni oldini oladi.

Jadvalda `find` va `.env` `fixed`: `verify` ular yo'qligini ko'rdi. `.bash_history` uchun "tuzatildi" deyilgan edi, lekin topilma joyida, shuning uchun `not-fixed`. `fleet-report` uchun risk egasi qabul qilgan: u zaif bo'lib qoladi va ochiqlar ro'yxatida ko'rinmasa ham, hisobotda alohida bo'limda turishi kerak. Laboratoriyaning "Ochiq qolgan" qatori faqat tuzatilishi kutilayotganlarni ko'rsatadi.

### Himoyachi tomonidagi iz

Audit ham server logida qoladi. Mijozning SOC'i retest oynasini bilsa, bu yozuvlarni tanishtiradi.

```pt run
const lab = pt.lab();
const host = lab.audit.linux("app01");
host.run({ categories: ["suid", "secrets"] });
host.run({ categories: ["suid", "secrets"] });
for (const e of lab.eng.events({ source: "auth" }))
  console.log(`${e.time} ${e.kind} ${e.data.account}: ${e.data.detail}`);
```

```text
2026-03-02 09:02 config-audit audit: SUID/SGID fayllar
2026-03-02 09:04 config-audit audit: fayllar va tarixdagi sirlar
2026-03-02 09:06 config-audit audit: SUID/SGID fayllar
2026-03-02 09:08 config-audit audit: fayllar va tarixdagi sirlar
```

Ikki ishga tushirish ikki juft yozuv qoldiradi: asl audit va retest. Real serverda bular audit akkauntining sessiyasi, `sudo` logi va fayl o'qish yozuvlari (sozlangan bo'lsa). Retest akkaunti va vaqti oldindan kelishiladi, tugagach akkaunt o'chiriladi (87-dars).

### Mashq: retest holatini aniqlash

Bitta topilma bir necha aktivda bo'lganda umumiy holat qanday? Funksiyani tugating. Qoidalar: yozma qabul qilingan risk ustun; boshqa usul yoki nol tekshiruv `not-tested`; hammasi tekshirilmaguncha `fixed` yo'q.

```pt run
type Check = { total: number; checked: number; vulnerable: number; sameMethod: boolean; accepted?: boolean };

function status(c: Check): string {
  // TODO: tekshirilmagan aktivlar va usul farqi hisobga olinmagan
  return c.vulnerable === 0 ? "fixed" : "not-fixed";
}

console.log(status({ total: 3, checked: 3, vulnerable: 1, sameMethod: true }));
console.log(status({ total: 3, checked: 0, vulnerable: 0, sameMethod: true }));
```

```pt test
const c = (total: number, checked: number, vulnerable: number, sameMethod = true, accepted = false) =>
  status({ total, checked, vulnerable, sameMethod, accepted });
check("hammasi tekshirildi va toza: fixed", () => c(4, 4, 0) === "fixed");
check("tekshirilmagan: not-tested", () => c(3, 0, 0) === "not-tested");
check("qisman tekshirildi, topilmadi: not-tested", () => c(5, 3, 0) === "not-tested");
check("boshqa usul: not-tested", () => c(2, 2, 0, false) === "not-tested");
check("bir qismi zaif: partial", () => c(10, 10, 1) === "partial");
check("hammasi zaif: not-fixed, qabul qilingan risk ustun", () => c(2, 2, 2) === "not-fixed" && c(2, 2, 2, true, true) === "risk-accepted");
```

## Qachon qo'llamaslik kerak

**Tuzatish bajarilmaguncha retest qilmang.** O'zgarish production'ga chiqmagan bo'lsa, natija ma'nosiz. Mijozdan o'zgarish havolasi va deploy sanasini so'rang.

**Retestni yangi pentestga aylantirmang.** Yangi topilma chiqsa, uni yozing va alohida kelishing; ko'lamni jimgina kengaytirmang.

**Xavfli tekshiruvni beparvo takrorlamang.** Asl sinovda xizmatni uzish xavfi bo'lgan bo'lsa, o'sha oyna va ehtiyot choralari retestda ham kerak.

**Skanerning "yo'q" deganiga yolg'iz ishonmang.** Zaiflik topilmasligi skaner sozlamasi, akkaunt muddati yoki tarmoq filtri tufayli ham bo'lishi mumkin. Avval sinov ishlayotganini tekshiring (masalan akkaunt kira oladimi).

**"Toza hisobot" bosimiga bo'ysunmang.** Ochiq topilma ochiq yoziladi. Auditorga kerakli narsa rostgo'y holat.

## Himoyachi nuqtai nazaridan

Tuzatishni faqat tiket yopilishi bilan emas, tekshiruv bilan yakunlang: konfiguratsiya auditini CI yoki muntazam ishga tushirishga qo'ying, shunda ruxsat yana ochilsa, signal keladi. Har topilma uchun egasi, muddati va tekshirish buyrug'ini yozing. Masalan fayl ruxsatini egasi `stat -c '%a %U:%G' /opt/ingest/.env` bilan tekshiradi va `chmod 600` bilan toraytiradi.

```bash
stat -c '%a %U:%G %n' /opt/ingest/.env
chmod 600 /opt/ingest/.env
```

Retest natijasidan jarayon haqida ham xulosa chiqaring. Bir xil turdagi topilma `not-fixed` bo'lib qaytsa, muammo odatda bitta server emas: konfiguratsiya shablonida, deploy skriptida yoki egasi noaniqligida. app01 misolida `.env` yopilib, tarix faylidagi parol qolgani shuni ko'rsatadi: jamoa hisobotdagi aniq yo'lni tuzatgan, "sir ochiq faylda turmasin" qoidasini emas. Debrief'da shu tizimli sababni ayting va uni tekshiradigan avtomatik nazoratni taklif qiling.

Sir fayli bir marta ochiq turgan bo'lsa, ruxsatni to'g'rilash yetmaydi: parolni almashtiring, chunki u allaqachon o'qilgan bo'lishi mumkin. Retest hisoboti buni ham ko'rsatishi kerak.

## Xulosa

- Retest har bir asl topilmaning hozirgi holatini tekshiradi, yangi pentest emas.
- Tasdiqlash uchun asl sinov bir xil pozitsiya va usulda takrorlanadi.
- "Tuzatildi" da'vosi dalil emas; tekshirilmagan topilma `not-tested`, qabul qilingan risk esa `fixed` emas.
- Topilmalarni vosita raqami emas, barqaror kalit (aktiv, joy, tur) bilan moslang.
- Ochilgan sir uchun ruxsatni to'g'rilashdan tashqari sirni almashtiring.
- Keyingi darsda tashqaridan kelgan zaiflik xabari jarayoni: responsible disclosure va bug bounty.
