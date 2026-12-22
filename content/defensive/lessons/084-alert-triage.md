---
n: 84
slug: alert-triage
title: "Alert triage: birinchi o'n besh daqiqa"
summary: "Alert kelgandan keyingi tekshiruv tartibi: qoida aynan nimani ko'rgani, kim va qaysi aktiv, ruxsat bormi, muvaffaqiyatli bo'ldimi. True positive, false positive va benign true positive farqi, yopish sababi va eskalatsiya mezoni. Laboratoriyada uch alert kontekst bilan tekshiriladi va qaror funksiyasi yoziladi."
duration: 45
sources:
  - id: nist-61r3
    note: "RS.MA-02 (triage va validatsiya), RS.MA R1 (kelish tartibida emas), DE.AE-07 (kontekst), DE.AE-08 (incident e'lon qilish mezoni), RS.AN-06 (amallarni yozish)"
  - id: mitre-11-strategies
    note: "Triage uchun vaqt chegarasi (time box) va alert natijalarining to'rt toifasi (5-strategiya)"
  - id: ecs
    note: "event.kind, event.category, event.outcome va event.action maydonlari"
quiz:
  - q: "Qoida \"deploy akkaunti sudo ishlatdi\" deb signal berdi. Harakat haqiqatan bo'lgan va egasi chipta bilan rejali deploy ekanini tasdiqlagan. Qaysi qaror?"
    options:
      - "False positive: deploy ishi ruxsatli, demak qoida noto'g'ri ishlagan va o'chiriladi"
      - "True positive: sudo haqiqatan bajarilgan, shuning uchun host darhol tarmoqdan ajratiladi"
      - "Benign true positive: tasdiqni biriktirib yopish, takrorlansa tor istisno"
      - "Shovqin deb izohsiz yopish, chunki egasi tasdiqlagan ish uchun yozuv yuritilmaydi"
    answer: 2
    explain: "Qoida ko'rgan narsa haqiqatan bo'lgan, demak false positive emas. Ruxsat etilgani uchun incident ham emas. Butun qoidani o'chirish begona sudo'ni ham ko'rmay qolishga olib keladi."
  - q: "Ruxsatni faqat akkaunt egasi tasdiqlay oladi, u esa hozir javob bermayapti. Aktiv muhim va kirish muvaffaqiyatli. Nima qilinadi?"
    options:
      - "Kechgacha javob bo'lmasa, false positive deb yopiladi"
      - "Kirish muvaffaqiyatli, demak parol egasida deb yopiladi"
      - "Akkaunt darhol o'chirib tashlanadi, tasdiq keyin so'raladi"
      - "Yopilmaydi: noma'lum holat yozib qo'yilib, eskalatsiya qilinadi"
    answer: 3
    explain: "Javob yo'qligi ruxsat dalili emas. Muhim aktivda muvaffaqiyatli va tasdiqlanmagan kirish kutib turmaydi. O'chirish esa qaytmas va dalilni yo'qotadi."
  - q: "`Failed password for invalid user ubuntu` satrini ko'rib \"ubuntu akkaunti buzilgan\" degan qoida chiqdi. Nima noto'g'ri?"
    options:
      - "Hech narsa: akkaunt nomi bilan urinish bo'lgani uning buzilganiga yetarli"
      - "Bunday akkaunt yo'q va kirish bo'lmagan: qoida noto'g'ri"
      - "Faqat daraja noto'g'ri: urinish ham buzilish, lekin low bo'lishi kerak"
      - "Akkaunt buzilgan, invalid so'zi iz yashirish uchun"
    answer: 1
    explain: "`invalid user` sshd bu nomni yaroqli akkaunt deb qabul qilmaganini bildiradi (odatda bunday akkaunt yo'q), urinish esa muvaffaqiyatli kirish emas. Bu false positive va qoidani tuzatish kerak."
  - q: "Navbatda 40 ta past alert va crown jewel'da bitta yangi alert bor. 800-61r3 ga mos tartib qaysi?"
    options:
      - "Eng eski alertdan boshlab, kelish tartibida ko'rib chiqish"
      - "Avval 40 ta past alertni tez yopib, keyin crown jewel'ga o'tish"
      - "Past alertlarni ommaviy yopib, faqat bittasini qoldirish"
      - "Xavf omillari bo'yicha crown jewel'dagi alertni birinchi bo'lib ko'rish"
    answer: 3
    explain: "Hujjat birinchi kelganga birinchi xizmat qilmaslikni tavsiya qiladi. Past alertlar ko'rib chiqilmay o'chirilmaydi, ular navbatda qoladi."
  - q: "Nega yopish sababi majburiy maydon bo'lishi kerak?"
    options:
      - "Qaror keyin tekshirilsin va qoida egasi nimani tuzatishni bilsin"
      - "SIEM sababsiz alertni yopilgan hisoblamay, statistikadan chiqarib tashlaydi"
      - "Sabab maydoni kunlik yopishlar sonini cheklab turadi"
      - "Sabab keyingi shunday alertni avtomatik istisno qiladi"
    answer: 0
    explain: "Sababsiz yopish xatoni topishga ham, false positive manbasini tuzatishga ham imkon bermaydi."
  - q: "15 daqiqa tugadi, holat hali aniq emas. To'g'ri qadam?"
    options:
      - "False positive deb yopish: vaqtida dalil topilmagani hujum yo'qligini ko'rsatadi"
      - "Aniq hukm chiqmaguncha shu alertda davom etib, qolganlarini surish"
      - "Faktlar va ochiq savollar bilan tergovga yoki eskalatsiyaga o'tkazish"
      - "Alertni izohsiz boshqa tahlilchiga berish, u oldingi xulosaga bog'lanmasligi uchun"
    answer: 2
    explain: "Time box navbatni ushlab turish uchun; u qarorni majburan chiqarish emas. Noaniq holat noaniq deb yoziladi va uzatiladi."
task:
  title: "Triage qarori"
  prompt: |
    `decide(f)` funksiyasini yozing. `f` maydonlari: `happened` (harakat haqiqatan bo'lganmi), `authorized` (ruxsat tasdiqlanganmi), `success` (muvaffaqiyatli bo'lganmi), `reason` (qarorni asoslovchi matn). Birinchi uchtasi `true`, `false` yoki `null` (noma'lum).

    Qaytariladigan qiymat:

    1. `"ma'lumot-yetarli-emas"`: `happened` noma'lum, yoki harakat bo'lgan-u `authorized` noma'lum, yoki `reason` bo'sh (faqat bo'shliq ham bo'sh).
    2. `"false-positive"`: harakat bo'lmagan.
    3. `"benign-true-positive"`: bo'lgan va ruxsat etilgan.
    4. `"true-positive-shoshilinch"`: bo'lgan, ruxsatsiz va muvaffaqiyatli.
    5. `"true-positive"`: bo'lgan, ruxsatsiz, muvaffaqiyatli emas.
  lang: ts
  starter: |
    type Facts = { happened: boolean | null; authorized: boolean | null; success: boolean | null; reason: string };

    function decide(f: Facts): string {
      // TODO: noma'lum javob va yozilmagan sababni hisobga oling
      return f.happened ? "true-positive" : "false-positive";
    }

    const sample = { happened: true, authorized: true, success: true, reason: "CHG-41 bo'yicha deploy" };
    console.log(decide(sample));
  solution: |
    type Facts = { happened: boolean | null; authorized: boolean | null; success: boolean | null; reason: string };

    function decide(f: Facts): string {
      const unknown = f.happened === null || (f.happened && f.authorized === null) || !f.reason.trim();
      if (unknown) return "ma'lumot-yetarli-emas";
      if (!f.happened) return "false-positive";
      if (f.authorized) return "benign-true-positive";
      return f.success ? "true-positive-shoshilinch" : "true-positive";
    }

    const sample = { happened: true, authorized: true, success: true, reason: "CHG-41 bo'yicha deploy" };
    console.log(decide(sample));
  solutionNotes: |
    - Noma'lumlik tekshiruvi birinchi turadi: `null` ni `false` deb o'qish (`!f.happened`) javobsiz savolni "bo'lmagan" ga aylantiradi.
    - Harakat bo'lmagan bo'lsa ruxsat savoli ma'nosiz, `authorized: null` xalaqit bermaydi.
    - `success` faqat ruxsatsiz holatda shoshilinchlikni o'zgartiradi, hukmni emas.
  checklist:
    - "null qiymat false deb o'qilmaydi"
    - "bo'sh sabab bilan qaror chiqmaydi"
    - "false positive da ruxsat so'ralmaydi"
    - "muvaffaqiyatli ruxsatsiz harakat shoshilinch"
---

## Muammo

Navbatda uch alert. Birinchisi: SSH'da o'ndan ortiq xato urinishdan keyin muvaffaqiyatli kirish. Ikkinchisi: `deploy` akkaunti `sudo` ishlatdi. Uchinchisi: "akkaunt buzilgan", chunki log satrida `invalid user` so'zi bor. SIEM hammasiga bir xil "high" qo'ygan.

Yangi tahlilchi ikki xatodan birini qiladi. Yo har alertda hostni o'chirishni taklif qiladi, yo bir necha marta yolg'on signal ko'rgach hammasini "false positive" deb yopib ketadi. Ikkalasining ildizi bitta: tekshiruvsiz hukm. Triage - qisqa, tartibli va yozib qolinadigan tekshiruv: alert rostmi, muhimmi va endi kimga kerak.

## Asosiy g'oya

### Triage nima

800-61r3 `RS.MA-02` natijasi: hodisa xabarlari saralanadi va tasdiqlanadi. Tavsiyasi ikki bosqich: hodisa haqiqatan bo'lganini dastlabki ko'rib chiqish, keyin og'irligi va javob shoshilinchligini baholash. Uchinchi tomon xabarlari ham (mijoz, hamkor, boshqa IR jamoasi) shu yo'ldan o'tadi: hamma signal SIEM'dan kelmaydi.

`DE.AE-08` esa hodisa (incident) qachon e'lon qilinishini belgilaydi: tahlil qilingan faoliyat belgilangan mezonga mos kelsa, ma'lum false positive holatlari hisobga olingan holda. Demak "incident" deyish tahlilchi kayfiyati emas, oldindan yozilgan mezon qarori.

### Birinchi savollar

Laboratoriyadagi `soc.ir.triageQuestions` birinchi 15 daqiqada javob beriladigan savollar ro'yxati (kurs tartibi, standart emas):

1. Qoida aynan nimani ko'rdi, xom hodisalar qani?
2. Tasvirlangan harakat haqiqatan sodir bo'lganmi?
3. Kim: akkaunt, host, manba IP kimniki?
4. Aktiv qanchalik muhim?
5. Ruxsat, o'zgarish so'rovi yoki rejali ish bormi (egasi tasdiqlaganmi)?
6. Shu obyektda boshqa alertlar bormi?
7. Muvaffaqiyatli bo'lganmi (kirish, yozish, chiqish)?
8. Hozir ham davom etyaptimi?

Tartib tasodifiy emas. Alert matni hukm emas, shuning uchun avval xom yozuv ochiladi. Ruxsat savoli identifikatsiyadan keyin keladi, chunki kimdan so'rashni bilish kerak. Davom etyaptimi degan savol "ha" bo'lsa, qolgan tartib tezlashadi va containment masalasi (86-dars) darhol ochiladi.

### To'rt natija va benign true positive

MITRE "11 Strategies" kitobi alert va haqiqatni to'rt katakka ajratadi:

| | Yomon harakat bo'lgan | Bo'lmagan |
|---|---|---|
| Alert ishladi | true positive | false positive |
| Alert ishlamadi | false negative | true negative |

Amalda beshinchi holat eng ko'p vaqt oladi: qoida to'g'ri ishlagan, harakat bo'lgan, lekin ruxsatli. Buni **benign true positive** deymiz (6-dars). Uch qaror uch xil keyingi qadam beradi:

| Qaror | Sharti | Keyingi qadam |
|---|---|---|
| False positive | qoida tasvirlagan narsa bo'lmagan | qoidani tuzatish |
| Benign true positive | bo'lgan va ruxsatli | tasdiqni biriktirish; takrorlansa tor va muddatli istisno |
| True positive | bo'lgan va ruxsatsiz | incident, scoping, eskalatsiya |

False positive va benign true positive'ni aralashtirsangiz, qoida egasi noto'g'ri narsani tuzatadi. Birinchisida mantiq xato, ikkinchisida mantiq to'g'ri, faqat tashkilot konteksti yetishmaydi.

## Chuqurroq: kontekst, vaqt va yozuv

### Kontekst qayerdan keladi

`DE.AE-07` tahlilga kontekst va tahdid ma'lumotini, masalan aktiv ro'yxatini, qo'shishni tavsiya qiladi. 25-darsdagi enrichment aynan shu: `host` yonida aktiv muhimligi va egasi, `user` yonida bo'lim va akkaunt turi (odam yoki xizmat), `src.ip` yonida ichki yoki tashqi ekani. ECS normalizatsiyasi (24-dars) tekshiruv savollarini maydonlarga bog'laydi:

| Savol | ECS maydoni |
|---|---|
| Bu nima turdagi yozuv: oddiy event yoki alert? | `event.kind` |
| Qaysi faoliyat toifasi? | `event.category`, `event.action` |
| Muvaffaqiyatlimi? | `event.outcome` |
| Kim, qayerda, qayerdan? | `user.name`, `host.name`, `source.ip` |

`event.outcome` muvaffaqiyat savolini tezlashtiradi, lekin uni kim to'ldirganini biling: parser noto'g'ri bo'lsa, maydon ham noto'g'ri. Shubha bo'lsa xom satrga qayting.

### Vaqt chegarasi

MITRE kitobi triage uchun **time box** ishlatilishini aytadi: bitta alertga haddan tashqari ko'p vaqt ketib, qolganlari eskirmasin. Kursdagi 15 daqiqa shu g'oyaning o'quv qiymati. Muddat tugaganda holat noaniq bo'lsa, u "false positive" ga aylanmaydi: yozilgan faktlar va ochiq savollar bilan tergovga o'tadi.

Navbat tartibi ham muhim: r3 resurs cheklangani uchun hodisalarni kelish tartibida emas, xavf omillari bo'yicha ko'rishni tavsiya qiladi. Crown jewel'dagi muvaffaqiyatli kirish o'nlab port skanidan oldin turadi.

### Yozuv

`RS.AN-06` tergovda bajarilgan amallar yozib borilishini va yozuvning butunligi saqlanishini tavsiya qiladi. Triage yozuvi qisqa, lekin o'zi turib tushunarli bo'lsin:

```text
Alert: A1, 03:07 mahalliy, www
Ko'rilgan: deploy uchun 203.0.113.20 dan parol qabul qilingan
Tekshirilgan: auth.log, shu manba bo'yicha barcha yozuvlar, aktiv reyestri
Qaror: true positive, eskalatsiya 03:19 (egasi boshqa kanal orqali rad etdi)
Ochiq savol: kirishdan keyin qanday buyruqlar bajarilgan
```

Ko'rilgan fakt, qaror va noma'lum joy alohida yoziladi (8-dars). Yopish sababi ham shu yozuvning bir qismi: "shovqin" sabab emas, "monitoring serveri har kuni shu vaqtda tekshiradi, egasi tasdiqlagan" sabab.

### Bog'liq alertlar va takrorlar

Oltinchi savol, shu obyektda boshqa alertlar bormi, ko'pincha hukmni o'zgartiradi. Yakka holda "yangi manbadan kirish" zaif signal; shu akkauntda bir soat oldin parol urinishlari, keyin yangi pochta qoidasi bo'lsa, bu bitta hikoya (28-dars). Shuning uchun navbatdagi kartada obyekt bo'yicha oxirgi alertlar ko'rinsin. Takrorlanadigan bir xil alertlarni bittadan yopish o'rniga guruhlang va sababini bir marta hal qiling (37-dars), lekin guruhdan tashqariga chiqadigan bittasini ajrata oladigan bo'ling: yuzta bir xil skan orasidagi bitta muvaffaqiyatli kirish aynan shunday yo'qoladi.

### Har qoidaga kichik yo'riqnoma

Sakkiz umumiy savol har qoida uchun aniq ko'rsatmaga aylantiriladi. Laboratoriyadagi uch qoida uchun namuna:

| Qoida | Qaysi xom yozuv | Kimdan tasdiq | Eskalatsiya sharti |
|---|---|---|---|
| Xatolardan keyin kirish | `auth.log`: qabul qilingan va rad etilgan satrlar | akkaunt yoki tizim egasi, boshqa kanalda | tashqi manba va egasi tasdiqlamadi |
| `deploy` sudo | `sudo` satri, deploy chiptasi va vaqti | platforma jamoasi | buyruq deploy tartibiga kirmaydi |
| `invalid user` | shu manbaning hamma yozuvi | kerak emas | birorta muvaffaqiyat paydo bo'lsa |

Yo'riqnoma tahlilchining malakasi o'rnini bosmaydi, u yangi tahlilchiga nimadan boshlashni va kimni uyg'otishni beradi. Qoidaning egasi uni qoida bilan bir joyda yuritadi: qoida o'zgarsa, yo'riqnoma ham o'zgaradi. Bir necha marta "bu alertda nima qilishni bilmadim" degan yozuv chiqsa, bu tahlilchi emas, qoida hujjati kamchiligi.

### Uchinchi tomon signali

Mijoz "sizning serveringizdan bizga hujum kelyapti" desa yoki hamkor shubhali xat haqida yozsa, unda qoida ham, xom hodisa ham tayyor emas. Triage teskari yuradi: xabardagi vaqt (mintaqasi bilan), manzil va belgini oling, o'z logingizdan moslikni qidiring va topilmasa nega topilmaganini yozing: hodisa bo'lmaganmi yoki shu manba yig'ilmaydimi. r3 bunday xabarlarni jiddiy qabul qiladigan mexanizm bo'lishini tavsiya qiladi. Jo'natuvchiga qabul qilinganini tasdiqlang, lekin tekshirilmagan narsani aytmang.

### Triage nimani ko'rmaydi

Triage alert bergan qoida ko'rgan narsadan boshlanadi, shuning uchun uchta ko'r joyi bor. Birinchisi: qoida ko'rmagan qadamlar, masalan kirishdan keyingi buyruqlar boshqa manbada yotadi va uni kimdir ochmasa, ko'rinmaydi. Ikkinchisi: manbaning o'zi jim bo'lsa, "boshqa yozuv yo'q" javobi tinchlik emas; avval manba sog'lom ekanini tekshiring (30-dars). Uchinchisi: ruxsat tasdig'i noto'g'ri odamdan olinishi mumkin. Tizim egasi emas, shunchaki shu jamoadagi kimdir "ha, bizniki bo'lsa kerak" desa, bu tasdiq emas. Tasdiqda kim, qachon, qaysi chipta va qaysi vaqt oralig'i uchun aytgani yozilsin.

## Misol: uch alert

> **Ta'lim maqsadida.** SSH orqali parol tanlash va kirish izi bu yerda sintetik log sifatida berilgan. Bunday amalni ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin; xodim akkaunti yozuvlarini faqat vakolat va zarur hajmda ko'ring (O'RQ-547, 10 va 19-moddalar, kurs talqini). Batafsil: 2-dars.

Bir kunlik loglarda uch qoida ishladi. Har biri uchun xom hodisa va kontekstni yig'amiz:

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["ssh-bruteforce"] });
const rows = day.events as any[];
const msg = (e: any) => String(e.data.message ?? "");
const alerts = [
  { id: "A1", rule: "SSH'da 10+ xato urinishdan keyin kirish", hits: rows.filter((e) => e.src === "203.0.113.20" && msg(e).startsWith("Accepted")) },
  { id: "A2", rule: "deploy sudo ishlatdi", hits: rows.filter((e) => e.data.program === "sudo" && e.user === "deploy" && msg(e).includes("systemctl restart")) },
  { id: "A3", rule: "xabarda 'invalid user' bor, ya'ni 'akkaunt buzilgan'", hits: rows.filter((e) => e.src === "203.0.113.133" && msg(e).includes("invalid user")) },
];
for (const a of alerts) {
  const first = a.hits[0];
  console.log(`${a.id}: ${a.rule}`);
  console.log(`  hodisa: ${a.hits.length}, birinchisi ${soc.time.local(first.t)} ${first.host} ${first.user} ${first.src ?? "(mahalliy)"}`);
  console.log(`  aktiv: ${soc.asset(first.host)!.role}, muhimlik ${soc.asset(first.host)!.criticality}`);
  const same = rows.filter((e) => first.src && e.src === first.src);
  if (first.src) console.log(`  shu manbadan jami: ${same.length}, muvaffaqiyatli: ${same.filter((e) => msg(e).startsWith("Accepted")).length}`);
}
```

```text
A1: SSH'da 10+ xato urinishdan keyin kirish
  hodisa: 1, birinchisi 2026-03-10 03:07:23 www deploy 203.0.113.20
  aktiv: korporativ sayt, muhimlik medium
  shu manbadan jami: 141, muvaffaqiyatli: 1
A2: deploy sudo ishlatdi
  hodisa: 4, birinchisi 2026-03-10 13:17:34 db01 deploy (mahalliy)
  aktiv: PostgreSQL, muhimlik critical
A3: xabarda 'invalid user' bor, ya'ni 'akkaunt buzilgan'
  hodisa: 1, birinchisi 2026-03-10 00:26:50 www ubuntu 203.0.113.133
  aktiv: korporativ sayt, muhimlik medium
  shu manbadan jami: 3, muvaffaqiyatli: 0
```

A1 da bitta tashqi manbadan 141 yozuv va bitta muvaffaqiyat. A2 da to'rt mahalliy `sudo`, manba IP yo'q, birinchisi crown jewel `db01` da. A3 da uch urinish, birorta muvaffaqiyat yo'q. E'tibor bering: A2 ning aktivi eng muhim, lekin bu uni eng xavfli qilmaydi. Muhimlik navbat tartibiga ta'sir qiladi, hukmga emas.

Endi savollarga javob berildi deb olamiz. A2 da egasi rejali deploy'ni tasdiqladi, A1 da egasi bu kirish o'ziniki emasligini aytdi:

```soc run
const cases = [
  { id: "A1", observed: true, authorized: false, why: "kirish bo'lgan, egasi tasdiqlamadi" },
  { id: "A2", observed: true, authorized: true, why: "deploy jarayoni, egasi va chipta tasdiqlagan" },
  { id: "A3", observed: false, authorized: false, why: "bunday akkaunt yo'q, hech kim kirmagan" },
];
for (const c of cases) {
  const r = soc.ir.triage(c);
  console.log(c.id, r.verdict, "|", r.next);
  console.log("    sabab:", c.why);
}
```

```text
A1 true-positive | incident ochish, scoping va eskalatsiya
    sabab: kirish bo'lgan, egasi tasdiqlamadi
A2 benign-true-positive | tasdiqni biriktirib yopish; takrorlansa tor va muddatli istisno
    sabab: deploy jarayoni, egasi va chipta tasdiqlagan
A3 false-positive | sababni yozib yopish va qoidani tuzatish
    sabab: bunday akkaunt yo'q, hech kim kirmagan
```

Javoblar (`observed`, `authorized`) tahlilchi yig'adi, funksiya ularni uch natijaga aylantiradi. Qiyin qism funksiya emas, o'sha ikki maydonni dalil bilan to'ldirish. "Egasi javob bermadi" `authorized: false` emas, noma'lum. Modeldagi `soc.ir.triage` ikki qiymat qabul qiladi, shuning uchun noma'lum holatni o'zingiz boshqarishingiz kerak. Mashq aynan shuni qo'shadi.

### Mashq: triage qarori

Qaror funksiyasi noma'lum javobni va yozilmagan sababni alohida ko'rsin. Starter faqat `happened` ga qaraydi.

```soc run
type Facts = { happened: boolean | null; authorized: boolean | null; success: boolean | null; reason: string };

function decide(f: Facts): string {
  // TODO: noma'lum javob va yozilmagan sababni hisobga oling
  return f.happened ? "true-positive" : "false-positive";
}

const sample = { happened: true, authorized: true, success: true, reason: "CHG-41 bo'yicha deploy" };
console.log(decide(sample));
```

```soc test
const f = (happened: boolean | null, authorized: boolean | null, success: boolean | null, reason = "dalil biriktirildi") => ({ happened, authorized, success, reason });
check("tasdiqlangan rejali ish benign true positive", () => decide(sample) === "benign-true-positive");
check("harakat bo'lmagan bo'lsa false positive, ruxsat ahamiyatsiz", () => decide(f(false, null, null)) === "false-positive");
check("ruxsatsiz va muvaffaqiyatli kirish shoshilinch", () => decide(f(true, false, true)) === "true-positive-shoshilinch");
check("ruxsatsiz, lekin muvaffaqiyatsiz urinish shoshilinch emas", () => decide(f(true, false, false)) === "true-positive");
check("egasi hali javob bermagan bo'lsa yopilmaydi", () => decide(f(true, null, true)) === "ma'lumot-yetarli-emas");
check("sababsiz qaror qabul qilinmaydi", () => decide(f(false, false, false, "  ")) === "ma'lumot-yetarli-emas");
```

## Qachon qo'llamaslik kerak

**Triage to'liq tergov emas.** 15 daqiqada ildiz sabab yoki ko'lamni topishga urinmang. Maqsad: rostmi, muhimmi, kimga. Qolgani scoping (85-dars).

**Checklist o'ylashni almashtirmaydi.** Sakkiz savol minimum. Ssenariy savollarga sig'masa, masalan cloud rol sessiyasi yoki CI token, o'z savollaringizni qo'shing.

**Yopishni mukofotlamang.** "Kuniga N ta alert yopish" maqsadi tekshiruvni kesadi va benign deb belgilashni ko'paytiradi. Yopilganlarning tasodifiy namunasini ikkinchi tahlilchi qayta ko'rsin.

**Istisnoni keng yozmang.** `deploy` uchun butun `sudo` qoidasini o'chirish, o'g'irlangan `deploy` hisobining `sudo`sini ham yashiradi. Istisno akkaunt, host, buyruq, vaqt oynasi va muddat bilan tor bo'ladi (36-dars).

**Ruxsatni hujum gumoni bor kanaldan so'ramang.** Akkaunt buzilgan bo'lishi mumkin bo'lsa, unga pochta yozib "bu sizmi" deyish javobni hujumchidan olishga aylanadi. Boshqa kanaldan so'rang (83-dars).

**Alert ishlamagan joyni unutmang.** Triage faqat signal bergan narsani ko'radi. False negative'lar hunting va sinov bilan qidiriladi.

## Amalda nima qilish kerak

- Har qoida uchun triage yo'riqnomasini yozing: qaysi xom maydonlar, qaysi egasi, qaysi kontekst.
- Alert kartasiga aktiv muhimligi va egasini avtomatik qo'shing.
- Yopishda qaror turi va matnli sababni majburiy qiling.
- "Noma'lum" holatiga alohida status bering, uni false positive bilan aralashtirmang.
- Time box va eskalatsiya mezonini oldindan yozing: muhim aktiv, muvaffaqiyatli harakat, davom etayotgan faoliyat.
- Oyiga bir marta qoidalar bo'yicha true positive, benign va false positive ulushini ko'ring va eng shovqinlisini tuzating.

## Xulosa

- Triage xom hodisadan boshlanadi: alert matni va "high" yorlig'i hukm emas.
- False positive, benign true positive va true positive uch xil keyingi qadam beradi.
- Javob yo'qligi ruxsat ham, rad ham emas: noma'lum deb yoziladi.
- Time box navbatni himoya qiladi; vaqt tugashi yopish sababi emas.
- Qaror, dalil va ochiq savol yozib qoladi. Keyingi dars tasdiqlangan hodisaning og'irligi va chegarasini aniqlaydi.
