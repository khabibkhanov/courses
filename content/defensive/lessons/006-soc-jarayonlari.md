---
n: 6
slug: soc-jarayonlari
title: "SOC jarayonlari: navbat, darajalar, eskalatsiya, smena va runbook"
summary: "Alertdan yopilgan hodisagacha yo'l: navbat tartibi, severity va daraja (tier), eskalatsiya mezoni, incident lead, smena topshirish, on-call yuklamasi va runbook hamda playbook farqi; laboratoriyada hodisa kartasi, playbook qadamlari tartibi va navbat mashqi."
duration: 45
sources:
  - id: mitre-11-strategies
    note: "3.3.4 (To Tier or Not to Tier: tiered va tierless tashkil etish), shift handoff va pass-down log tavsiyasi"
  - id: sre-oncall
    note: "On-call yuklamasi: muhandislik ishiga kamida 50%, on-call 25% dan oshmasin, 12 soatlik smenada 2 tadan ortiq hodisa emas"
  - id: pagerduty-response
    note: "Severity darajalari tavsifi (SEV-1, SEV-2) va ikki daraja orasida ikkilanganda yuqorisini tanlash; Incident Commander roli"
  - id: nist-61r3
    note: "RS.MA-01..04: reja va incident lead, triage va validatsiya, toifalash va ustuvorlik, eskalatsiya va elevation"
quiz:
  - q: "Tahlilchi ikki daraja orasida ikkilanyapti (SEV-2 yoki SEV-3). PagerDuty hujjatidagi maslahat qaysi?"
    options:
      - "Avval pastini tanlab, dalil ko'paysa ko'tarish: behuda chaqiruv qimmat"
      - "Ishni to'xtatib yig'ilish qilish va daraja kelishilgach javobni boshlash"
      - "Yuqorisini tanlab ishlash, daraja bahsini hodisadan keyinga qoldirish"
      - "Darajani bo'sh qoldirib tergovni boshlash, uni post-mortemda qo'yish"
    answer: 2
    explain: "Hujjat hodisa paytida daraja haqida bahslashmaslikni, yuqorisini tanlashni va keyin post-mortemda qayta ko'rishni aytadi. Bu PagerDuty tavsiyasi, universal standart emas."
  - q: "Eskalatsiya va elevation farqi nimada (NIST SP 800-61r3 bo'yicha)?"
    options:
      - "Eskalatsiya resurs yoki vaqtni oshirish, elevation yuqori boshqaruvni jalb etish"
      - "Eskalatsiya hodisa severity'sini ko'tarish, elevation tahlilchi huquqlarini vaqtincha oshirish"
      - "Eskalatsiya tashqi tomonlarga xabar berish, elevation esa ishni ichkarida L1 dan L2 ga o'tkazish"
      - "Ikkisi sinonim: 61r3 ikkalasini ham hodisani incident lead'ga topshirish ma'nosida ishlatadi"
    answer: 0
    explain: "RS.MA-04 izohida escalation resurs yoki vaqtni ko'paytirishni, elevation esa boshqaruvning yuqori darajasini jalb etishni anglatadi."
  - q: "Tungi smena tugayapti. Yarim tekshirilgan alert bor. To'g'ri topshirish qaysi?"
    options:
      - "\"Ertaga davom etadi\" deb yopish, kunduzgi smena kerak bo'lsa qayta ochadi"
      - "Kirayotgan tahlilchiga og'zaki aytib berish, yozuvni tekshiruvdan keyin qilish"
      - "Fakt, tekshiruv, noma'lum, keyingi qadam va egani yozib, qabul tasdig'ini olish"
      - "Kartani o'z nomida qoldirib, ertaga kechki smenada o'zi tugatish"
    answer: 3
    explain: "Topshirish uzluksizlik va javobgarlik uchun hujjatlashtiriladi. Og'zaki gap yo'qoladi, erta yopish esa dalil va ko'rinishni yo'q qiladi."
  - q: "Runbook va playbook farqi bo'yicha qaysi ta'rif kursda qabul qilingan?"
    options:
      - "Runbook hodisa turining qarorlar zanjiri, playbook esa bitta amal qadamlari"
      - "Runbook bitta alert yoki amal qadamlari, playbook hodisa turining qarorlari"
      - "Runbook avtomat ishlaydigan skript, playbook odam bajaradigan hujjat"
      - "Runbook L1 tahlilchilari uchun, playbook rahbariyat uchun hujjat"
    answer: 1
    explain: "Bu kursdagi kelishuv; tashkilotlarda nomlar har xil ishlatiladi, shuning uchun o'z jamoangizda ta'rifni yozib qo'ying."
  - q: "Navbatda 200 ta alert, ko'pi yopilmay qoladi. SEV1 bitta. NIST RS.MA nimani aytadi?"
    options:
      - "Kelish tartibida ishlash: hech bir alert unutilmaydi, hammasi adolatli ko'riladi"
      - "Avval tez yopiladiganlarini tugatib, keyin SEV1 ga to'liq e'tibor berish"
      - "Kelish tartibida emas, xavfni baholab ustuvorlik bo'yicha ishlash"
      - "Alertlarni tahlilchilarga teng bo'lib, har biri o'z ulushini parallel ochishi"
    answer: 2
    explain: "61r3 resurs cheklangani uchun hodisalarni first-come, first-served asosida ko'rib chiqmaslikni tavsiya qiladi."
  - q: "Playbook'da `disable` (akkauntni o'chirish) `evidence` dan keyin turadi. Nega?"
    options:
      - "O'zgartirishdan oldin log va sessiyalar saqlanadi, aks holda dalil yo'qoladi"
      - "Dalil yig'ilayotganda hujumchi akkauntdan foydalana olmaydi, shoshilish shart emas"
      - "O'chirish tasdiq talab qiladi, `evidence` qadami esa shu tasdiqni beradi"
      - "Qadamlar egalarining bandligiga qarab joylanadi, mantiqiy bog'liqlik yo'q"
    answer: 0
    explain: "Modeldagi bog'liqlik o'zgartirishdan oldin dalil saqlashni ifodalaydi. Faol zarar davom etayotgan bo'lsa, containment va dalil yig'ish parallel bo'lishi mumkin: tartib qaror, dogma emas."
task:
  title: "Navbatni tartiblash va chaqirish"
  prompt: |
    `nextFromQueue(queue)` funksiyasini yozing. Har element: `id`, `sev` (1-4), `ageMin` (daqiqa), `acked`.

    1. Faqat `acked` bo'lmagan elementlar qoladi.
    2. Saralash: `sev` kichigi oldin; teng bo'lsa `ageMin` kattasi oldin.
    3. `page` - darhol chaqirish belgisi: `sev` 1 bo'lsa har doim `true`; aks holda `ageMin` darajaning chegarasidan qat'iy katta bo'lsa `true`. Chegaralar (daqiqa): SEV2 - 15, SEV3 - 60, SEV4 - 240.

    Chegaralar o'quv siyosati, standart emas.
  lang: ts
  starter: |
    type Item = { id: string; sev: number; ageMin: number; acked: boolean };

    function nextFromQueue(queue: Item[]): { id: string; page: boolean }[] {
      // TODO: hozir kelgan tartibda qaytadi va hech kim chaqirilmaydi
      return queue.map((q) => ({ id: q.id, page: false }));
    }

    console.log(nextFromQueue([
      { id: "A-1", sev: 3, ageMin: 90, acked: false },
      { id: "A-2", sev: 1, ageMin: 4, acked: false },
      { id: "A-3", sev: 2, ageMin: 40, acked: true },
      { id: "A-4", sev: 3, ageMin: 20, acked: false },
    ]));
  solution: |
    type Item = { id: string; sev: number; ageMin: number; acked: boolean };

    const LIMIT: Record<number, number> = { 1: 0, 2: 15, 3: 60, 4: 240 };

    function nextFromQueue(queue: Item[]): { id: string; page: boolean }[] {
      return queue
        .filter((q) => !q.acked)
        .sort((a, b) => a.sev - b.sev || b.ageMin - a.ageMin)
        .map((q) => ({ id: q.id, page: q.sev === 1 || q.ageMin > LIMIT[q.sev] }));
    }

    console.log(nextFromQueue([
      { id: "A-1", sev: 3, ageMin: 90, acked: false },
      { id: "A-2", sev: 1, ageMin: 4, acked: false },
      { id: "A-3", sev: 2, ageMin: 40, acked: true },
      { id: "A-4", sev: 3, ageMin: 20, acked: false },
    ]));
  solutionNotes: |
    - Tasdiqlangan (acked) ish navbatdan chiqadi: uning egasi bor.
    - Ikki kalitli saralash: avval xavf, keyin kutish vaqti.
    - `page` chegaradan "qat'iy katta" bo'lganda, aynan 15 daqiqa hali chaqirmaydi.
    - Haqiqiy tizimda `acked` bo'lgan, lekin qotib qolgan ishlar uchun alohida tekshiruv kerak.
  checklist:
    - "acked elementlar chiqariladi"
    - "Avval sev, keyin yosh bo'yicha"
    - "SEV1 doim chaqiradi"
    - "Chegaralar qat'iy katta shartida"
---

## Muammo

Soat 03:20. Bir soat ichida o'nlab alert, navbatda uchtasi "yuqori". L1 tahlilchisi birinchisini o'zi hal qilmoqchi, ikkinchisini "ertalab L2 ko'radi" deb qoldiradi, uchinchisi haqida esa kimnidir uyg'otishga ikkilanadi. Ertalab smena topshiriladi va ikkinchi alert egasiz qoladi: tungi tahlilchi uni ko'rgan deb o'ylaydi, kunduzgisi esa ko'rmaganini bilmaydi.

Muammo tahlilchining bilimida emas, jarayonda: navbat tartibi yo'q, "qachon chaqirish" mezoni yo'q, topshirish og'zaki. Jarayon bu savollarni hodisadan oldin javoblaydi.

## Asosiy g'oya

### Alertning yo'li

Har alert bitta kartada holatlardan o'tadi. Laboratoriyadagi `soc.ir` modeli: `new -> triage -> investigating -> contained -> eradicated -> recovered -> closed`; `triage` va `investigating` dan to'g'ridan-to'g'ri `closed` ga o'tish mumkin. Yopish va orqaga qaytish izoh talab qiladi. Karta nimaga kerak: kim, qachon, nima qildi va nega degan savolga bir joyda javob bor.

```mermaid
stateDiagram-v2
    [*] --> new
    new --> triage
    triage --> investigating
    triage --> closed: "false yoki benign"
    investigating --> contained
    investigating --> closed
    contained --> eradicated
    contained --> investigating: "qayta paydo bo'ldi"
    eradicated --> recovered
    eradicated --> investigating: "qayta paydo bo'ldi"
    recovered --> closed
    recovered --> investigating: "qayta paydo bo'ldi"
```

Triage natijasi uchta: false positive (qoida noto'g'ri), benign true positive (voqea bo'lgan, lekin ruxsatli), true positive (haqiqiy va ruxsatsiz). NIST SP 800-61r3 ning `RS.MA-02` qismi hodisa haqiqatan yuz berganini tekshirib, jiddiyligi va shoshilinchligini baholashni aytadi.

### Triage savollari

Triage tez, lekin tasodifiy bo'lmasligi kerak. Kurs tahlilchidan har alertga bir xil savollarni so'raydi:

- Alert qaysi loglarga asoslangan va ular haqiqatan yetib kelganmi?
- Bu obyekt kimniki, qanchalik muhim?
- Shu harakat odatdagimi: oldin shu vaqtda, shu manbadan bo'lganmi?
- Ruxsat bormi: o'zgarish so'rovi, skaner jadvali, pentest oynasi?
- Qoidaning o'zi nimani tekshiradi, qayerda xato bersa bo'ladi?
- Agar rost bo'lsa, eng yomon oqibat nima va u hozir davom etyaptimi?

Javob "bilmayman" bo'lishi mumkin va u ham kartaga yoziladi. Ruxsatli ishni "benign true positive" deb belgilashda kim va qaysi hujjat bilan ruxsat berganini ko'rsating: og'zaki "bu biznikilar" degan gap bir hafta o'tib tekshirilmaydi. Shu yozuvlar qoidani sozlash uchun xom ashyo bo'ladi.

### Navbat, severity va ustuvorlik

`RS.MA-03` hodisalarni turi bo'yicha toifalab (ma'lumot sizishi, ransomware, akkaunt egallash, xizmatni to'xtatish), qanchalik tez javob berish kerakligini belgilaydi. 61r3 alohida aytadiki, resurs cheklangani uchun hodisalar birinchi kelgan - birinchi xizmat tartibida ko'rilmaydi.

Severity **ta'sir va aktiv muhimligi** bilan belgilanadi, alertni yozgan qoidaning "high" yorlig'i bilan emas. PagerDuty hujjatida SEV-1 ommaviy xabar va rahbariyat bilan aloqani talab qiladigan kritik holat, SEV-2 ko'p mijozga faol ta'sir qiladigan tizim muammosi; ikkilanganda yuqorisi tanlanadi. Aniq chegaralarni har tashkilot o'zi yozadi: laboratoriyadagi `soc.ir.severity` ta'sir (1-4), aktiv muhimligi va "faol davom etyaptimi" dan SEV beradigan o'quv matritsasi.

### Darajalar (tier)

MITRE "11 Strategies" kitobida "tier 1" old navbatdagi triage, "tier 2+" esa chuqur tergov va javob uchun ishlatiladi, ammo kitob darajali bo'lmagan tuzilmalar ham muvaffaqiyatli bo'lishini aytadi. O'n ikkitadan ko'p tahlilchi bo'lgan ko'p SOC darajalarga bo'ladi. Darajali tuzilmada: xizmat darajasi maqsadlari tahlilchilar bilan kelishiladi (har alertga qattiq soniya emas), L1 kamsitilmaydi, avtomatlashtirish va o'sish yo'li ochiq. Darajasiz tuzilmada: yangi tahlilchiga playbook va katta tahlilchi bilan juftlik kerak.

| Daraja | Odatiy ish (kurs modeli) | Eskalatsiya mezoni |
|---|---|---|
| L1 | triage, kontekst yig'ish, runbook bajarish | ruxsatni tasdiqlab bo'lmaydi; crown jewel; faol harakat |
| L2 | scoping, containment taklifi | bir nechta host yoki akkaunt; dalil murakkab |
| L3 yoki IR | forensika, qoida va hunting | jiddiy yoki keng hodisa |
| Incident lead | muvofiqlashtirish, aloqa, qaror | e'lon qilingan hodisa |

Avtopark kabi kichik jamoada bitta odam L1 va L2 bo'lishi mumkin. Unda daraja emas, rol va eskalatsiya mezoni yoziladi.

## Chuqurroq: eskalatsiya, incident lead va smena

61r3 `RS.MA-01` da hodisa e'lon qilingach javob rejasi uchinchi tomonlar bilan muvofiqlashtirib bajarilishini va incident lead tayinlashni ko'rib chiqishni aytadi. PagerDuty hujjatidagi **Incident Commander** hodisa holatining yagona manbai: aloqa kanalini yo'lga qo'yadi, ishni taqsimlaydi va o'zi tuzatuvchi bo'lmaydi. `RS.MA-04` eskalatsiyani (resurs yoki vaqtni ko'paytirish) elevation'dan (yuqori boshqaruvni jalb etish) ajratadi.

Eskalatsiya mezoni savol shaklida yoziladi, tahlilchining kayfiyatiga qoldirilmaydi:

- muvaffaqiyatli kirish yoki huquq oshirish ko'rildimi?
- crown jewel yoki shaxsga doir ma'lumot bazasi tegildimi?
- belgilangan vaqtda ruxsatni egasi tasdiqlamadimi?
- harakat hali davom etyaptimi?

Bitta "ha" bo'lsa L1 kutmaydi. Uyg'otish qimmat, uyg'otmaslik ham: mezon bu narxni oldindan tanlaydi.

**Smena topshirish.** MITRE kitobi smena yakunida chiqayotgan jamoa kirayotganiga muhim holatlar haqida ma'lumot berishini va buni markaziy stansiya logi hamda topshirish logi bilan rasman yozishni tavsiya qiladi: uzluksizlik, javobgarlik va tarixiy yozuv uchun. Yozuv shabloni:

```text
TOPSHIRISH 2026-03-03 07:00
Ochiq: INC-12 (investigating), egasi L2 Aziz; A-31 (triage), egasiz
Ko'rilgan: ...   Tekshirilgan: ...   Noma'lum: ...
Keyingi qadam va muddat: ...
Kuzatuvda: www SSH, 203.0.113.20
Infratuzilma: proxy logi 02:10 dan kechikmoqda
```

Kirayotgan tahlilchi qabul qilganini yozadi. Egasiz karta topshirilmaydi: avval egasi belgilanadi.

**Yopish mezoni.** Karta "zerikarli bo'ldi" degani uchun yopilmaydi. Yopilish yozuvida verdict, uning asosi, qilingan amallar va kuzatuvga qoldirilgan belgi bo'ladi. `recovered` holatidan yopishdan oldin tizim egasi xizmat normal ishlayotganini tasdiqlaydi va belgilangan muddat ichida qayta paydo bo'lish kuzatiladi. Belgi qaytsa, karta yana `investigating` ga o'tadi va sabab izohga yoziladi. 61r3 `RS.AN-06` tergov harakatlarini yozib borishni va yozuvlarning yaxlitligi hamda kelib chiqishini saqlashni tavsiya qiladi: kim qaysi buyruqni qachon bajarganini keyin tiklab bo'lsin. Post-mortem ayblash uchun emas: qaysi qadam kechikdi, qaysi ma'lumot yo'q edi, qaysi runbook yangilanadi degan savollarga javob beradi.

**Yuklama.** Google SRE kitobi on-call bo'yicha shunday chegara qo'yadi: muhandislik ishiga vaqtning kamida 50 foizi, on-call'ga 25 foizdan ko'p emas; 12 soatlik smenada o'rtacha ko'pi bilan 2 ta hodisa. Bu ishlab chiqarish on-call'i uchun, SOC alert navbati boshqacha, lekin fikr bir xil: doimiy haddan tashqari yuklama xato va charchoqqa olib keladi, uni o'lchash va kamaytirish kerak (7 va 36-darslar).

**Runbook va playbook.** Bu kursda runbook - bitta alert yoki amalni bajarish qadamlari, playbook - hodisa turidagi qarorlar va tartib. Har qadamda egasi, tasdiq talabi va "bajarildi" mezoni bo'lsin. Eski runbook zararli: oyda bir marta mashq va haqiqiy hodisalardan keyin yangilang.

### Eskalatsiya xabari va holat yangilanishi

Eskalatsiya "bir qarab qo'ying" degan xabar emas. Qabul qiluvchi qayta so'ramasdan qaror qila olishi kerak. Yaxshi xabar besh qismdan iborat:

1. **Nima ko'rildi:** fakt, vaqti (UTC va mahalliy farqi bilan) va manbasi.
2. **Nima tekshirildi:** ruxsat so'rovi kimga yuborildi, qanday javob keldi.
3. **Nima noma'lum:** masalan, kirishdan keyingi buyruqlar logi hali ko'rilmagan.
4. **Nima so'ralyapti:** containment uchun tasdiq, ikkinchi tahlilchi yoki tizim egasi.
5. **Muddat:** keyingi yangilanish qachon bo'ladi.

```text
INC-1, SEV2. 22:07Z (mahalliy 03:07) www da deploy uchun 203.0.113.20 dan parol bilan
muvaffaqiyatli SSH kirish, oldidan ko'p muvaffaqiyatsiz urinish. Egasi ruxsatni
tasdiqlamadi (hali javob yo'q). Noma'lum: kirishdan keyingi harakatlar, boshqa hostlar.
So'rov: manbani bloklash va akkauntni vaqtincha o'chirishga tasdiq. Keyingi xabar 22:40Z.
```

Faktni taxmindan ajrating: "hujumchi kirdi" emas, "shu manzildan muvaffaqiyatli kirish bor, egasi tasdiqlamadi". Bu farq 8-darsda dalil darajasi sifatida qaytadi. Javob kelmasa, mezon zaxira kontaktga o'tishni aytishi kerak: aks holda eskalatsiya bitta telefonga bog'lanib qoladi.

Tashqariga xabar berish (mijoz, regulyator, organ) alohida qaror. Uni L1 o'zi qabul qilmaydi: kim va qaysi muddatda xabar berishi 2-darsdagi majburiyatlar asosida oldindan yozilgan bo'lishi kerak.

### Runbook qanday ko'rinadi

Runbook tunda charchagan odam o'qiydi, shuning uchun qisqa va aniq bo'lsin. Bitta SSH alerti uchun namuna:

```text
RUNBOOK: linux SSH - ko'p muvaffaqiyatsiz urinishdan keyin kirish
Egasi: SOC yetakchisi. Oxirgi sinov: sana yoziladi.
1. Kirish bo'lgan host, akkaunt, manba IP va vaqtni kartaga yozing.
2. Manba ichkimi, ruxsatli skaner yoki ma'mur tarmog'imi: inventar va ruxsat ro'yxatini tekshiring.
3. Akkaunt egasiga alohida kanal orqali savol yuboring.
4. Kirishdan keyingi sessiya, sudo va yangi kalit yozuvlarini ko'ring.
5. Eskalatsiya: ruxsat tasdiqlanmasa yoki sudo ko'rinsa, darhol L2.
Bajarildi mezoni: verdict va uning asosi kartada.
```

Qadamlarda "tekshiring" so'zi yetarli emas: qayerda va qanday natija nimani anglatishi yozilsin. Alert yopilganda runbook'ga "nima yetishmadi" degan qisqa izoh qo'shilsa, hujjat tirik qoladi.

### Kichik jamoada jarayon

Avtopark SOC'ida kunduzi ikki-uch kishi bor, tunda bitta on-call. Bunday jamoada jarayon shunday soddalashadi: navbat bitta, severity uch-to'rt darajali, L1 va L2 roli navbatchiga, incident lead roli SOC yetakchisiga beriladi, u bo'lmasa oldindan tayinlangan zaxiraga. Qoida bitta: rolni kim bajarayotgani har doim ma'lum bo'lsin. Bir odam ikki rolda bo'lsa, muhim o'zgartirishdan oldin ikkinchi odamning, masalan tizim egasining, tasdig'i olinadi.

Tungi ssenariy: 22:07Z da alert keladi (mahalliy vaqtda 03:07), navbatchi kartani ochadi, egasiga xabar yuboradi, javob yo'qligi va crown jewel emasligini, lekin kirish muvaffaqiyatli ekanini yozadi, severity qo'yadi va runbook bo'yicha eskalatsiya qiladi. Ertalab kunduzgi smena shu kartadan davom etadi, hech kimga qo'ng'iroq qilib "nima bo'lgandi" deb so'ramaydi.

## Misol: karta va playbook

> **Ta'lim maqsadida.** `www` serveridagi SSH parol tanlash va keyingi kirish sintetik log sifatida berilgan. Bunday amalni ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

```soc run
const d = soc.day({ date: "2026-03-03", seed: 7, scenarios: ["ssh-bruteforce"] });
const hit = d.events.find((e) => e.source === "linux" && String(e.data.message).startsWith("Accepted password") && e.src === "203.0.113.20");
let c = soc.ir.incident("INC-1", "SSH kirish: www", hit.time);
c = soc.ir.move(c, "triage", "2026-03-02T22:10:00Z", "l1");
const verdict = soc.ir.triage({ observed: true, authorized: false });
c = soc.ir.move(c, "investigating", "2026-03-02T22:20:00Z", "l2", "L1 eskalatsiyasi: ruxsat yo'q");
for (const h of c.history) console.log(h.at, h.state, h.by, h.note);
console.log("obyektlar:", soc.ir.entities(hit).join(" "));
console.log("verdict:", verdict.verdict, "- keyingi:", verdict.next);
console.log("severity:", soc.ir.severity(3, soc.asset("www").criticality, true));
```

```text
2026-03-02T22:07:23.497Z new siem ochildi
2026-03-02T22:10:00Z triage l1 
2026-03-02T22:20:00Z investigating l2 L1 eskalatsiyasi: ruxsat yo'q
obyektlar: host:www user:deploy ip:203.0.113.20
verdict: true-positive - keyingi: incident ochish, scoping va eskalatsiya
severity: SEV2
```

Natijadagi birinchi qator kartani SIEM ochganini, keyingilari L1 va L2 harakatini ko'rsatadi. Izoh maydoni nega eskalatsiya qilinganini saqlaydi, ertangi smena shuni o'qiydi.

`www` muhimligi `medium`, ta'sir 3 va harakat davom etyapti deb olingan: SEV2. Severity omillarining qiymati tahlilchining qarori, model faqat hisoblaydi. Yopishga urinish izohsiz o'tmaydi va holat sakrab bo'lmaydi.

Endi playbook. Akkaunt egallash playbook'ida qadamlar bog'liqlikka ega.

```soc run
console.log(soc.ir.playbooks.account.steps.map((s) => s.id + (s.approval ? " (tasdiq)" : "")).join(" -> "));
console.log(soc.ir.checkOrder(soc.ir.playbooks.account, ["password", "evidence", "disable"]));
```

```text
evidence -> disable (tasdiq) -> revoke -> password -> mfa -> oauth -> mailrules -> enable (tasdiq)
[
  {
    "step": "password",
    "needs": "disable"
  }
]
```

Parolni akkaunt o'chirilmasidan oldin almashtirish modeldagi tartibni buzadi. `tasdiq` belgili qadam (akkauntni o'chirish va qayta yoqish) egasi yoki incident lead roziligisiz bajarilmaydi: avtomatlashtirishda ham shu chegara qoladi (89-darsda).

### Mashq: navbat va chaqirish

```soc run
type Item = { id: string; sev: number; ageMin: number; acked: boolean };

function nextFromQueue(queue: Item[]): { id: string; page: boolean }[] {
  // TODO: hozir kelgan tartibda qaytadi va hech kim chaqirilmaydi
  return queue.map((q) => ({ id: q.id, page: false }));
}

console.log(nextFromQueue([
  { id: "A-1", sev: 3, ageMin: 90, acked: false },
  { id: "A-2", sev: 1, ageMin: 4, acked: false },
  { id: "A-3", sev: 2, ageMin: 40, acked: true },
  { id: "A-4", sev: 3, ageMin: 20, acked: false },
]));
```

```soc test
const q = [
  { id: "x", sev: 2, ageMin: 15, acked: false },
  { id: "y", sev: 2, ageMin: 16, acked: false },
  { id: "z", sev: 1, ageMin: 0, acked: false },
  { id: "w", sev: 4, ageMin: 500, acked: false },
  { id: "v", sev: 1, ageMin: 90, acked: true },
];
check("acked chiqmaydi", () => nextFromQueue(q).every((r) => r.id !== "v"));
check("tartib: sev, keyin yosh", () => nextFromQueue(q).map((r) => r.id).join() === "z,y,x,w");
check("SEV1 doim chaqiradi", () => nextFromQueue(q).find((r) => r.id === "z")?.page === true);
check("SEV2 chegarasi qat'iy", () => { const r = nextFromQueue(q); return r.find((a) => a.id === "x")?.page === false && r.find((a) => a.id === "y")?.page === true; });
check("SEV4 uzoq kutgan chaqiradi", () => nextFromQueue(q).find((r) => r.id === "w")?.page === true);
check("bo'sh navbat", () => nextFromQueue([]).length === 0);
```

## Qachon qo'llamaslik kerak

**Jarayonni qog'oz uchun yozmang.** Ikki kishilik jamoada besh bosqichli tasdiq ishni to'xtatadi. Qadamlar soni xavfga mos bo'lsin.

**Severity'ni navbatni "yashil" qilish uchun tushirmang.** Past daraja yopilish vaqtini yaxshilaydi, xavfni emas (7-dars).

**Runbook'ni o'ylashning o'rniga qo'ymang.** Runbook ma'lum holat uchun; yangi belgi ko'rsangiz, undan chiqib eskalatsiya qiling va sababini yozing.

**Playbook tartibini dogma qilmang.** Shifrlash davom etayotgan bo'lsa, dalil saqlashni kutib zararni kattalashtirmang: parallel bajaring va nimani yo'qotganingizni yozing.

## Amalda nima qilish kerak

- karta maydonlarini belgilang: holat, egasi, severity va sababi, dalillar, keyingi qadam;
- severity matritsasini bir sahifada yozing va misollar bilan sinang;
- eskalatsiya savollarini va tungi kontaktni (zaxirasi bilan) ko'rinadigan joyga qo'ying;
- smena topshirish shablonini majburiy qiling va qabul tasdig'ini saqlang;
- har runbook'ga egasi va oxirgi sinov sanasini yozing;
- oyda bir marta navbatdagi eng eski ochiq kartalarni ko'rib chiqing.

## Xulosa

- Har alert egasi va holati bor kartada yuradi; yopish izoh va dalil talab qiladi.
- Severity ta'sir va aktiv muhimligidan chiqadi; navbat xavf bo'yicha, kelish tartibida emas.
- Eskalatsiya mezoni oldindan savol shaklida yoziladi; incident lead muvofiqlashtiradi.
- Topshirish yozma va tasdiqlangan bo'ladi; yuklama o'lchanadi, aks holda jarayon charchoqqa tayanadi.
- Darajalar tashkilotga bog'liq: darajasiz SOC ham ishlaydi. Keyingi dars shu jarayonni qanday o'lchashni va qaysi o'lchov aldashini ko'rsatadi.
