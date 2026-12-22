---
n: 109
slug: incident-response
title: "On-call va incident response"
summary: "Alert uyg'otgandan keyin nima bo'ladi: on-call tizimi (navbatchilik jadvali, eskalatsiya siyosati, SRE kitobidagi yuklama chegaralari: 25% vaqt, smenada 2 tadan ko'p bo'lmagan incident, 5 va 30 daqiqalik javob), incident e'lon qilish mezonlari, severity darajalari, rollar (Incident Commander, Operations, Communications, Planning; PagerDuty'da Deputy, Scribe, SME, Customer Liaison), command post va jonli incident hujjati, mitigation root cause'dan oldin. TTD, TTA, TTM, TTR ko'rsatkichlari va o'rtacha MTTR nega yolg'on gapirishi. Laboratoriyada incident vaqt chizig'i ko'rsatkichlarga va error budget sarfiga aylanadi, eskalatsiya siyosati ssenariylarda, bir haftalik page tarixi esa on-call yuklamasi nuqtai nazaridan tahlil qilinadi."
duration: 60
sources:
  - id: sre-oncall
    note: "11-bob: on-call yuklama chegaralari (25% vaqt, smenada 2 incident, jamoa hajmi), javob vaqtlari (5 va 30 daqiqa), actionable page'lar, tugash (burnout) va kam yuklama muammolari"
  - id: sre-incidents
    note: "14-bob: incident e'lon qilish mezonlari, rollar (command, operational, communication, planning), command post, jonli incident hujjati, handoff"
  - id: sre-incident-response
    note: "SRE Workbook 9-bob: incident response amaliyoti, rollar va jamoa bilan mashqlar"
  - id: pagerduty-response
    note: "PagerDuty Incident Response: before / during / after bo'limlari, rollar (Incident Commander, Deputy, Scribe, Subject Matter Expert, Customer Liaison, Internal Liaison)"
quiz:
  - q: "02:07 da `ingest-api` 5xx bera boshladi, 02:19 da page keldi, 02:24 da primary on-call ack qildi, 02:52 da rollback bilan xatolar to'xtadi, 03:40 da incident yopildi. TTA (time to acknowledge) qancha?"
    options:
      - "17 daqiqa (impact'dan ack gacha)"
      - "45 daqiqa (impact'dan mitigation'gacha)"
      - "5 daqiqa (page'dan ack gacha)"
      - "12 daqiqa (impact'dan page gacha)"
    answer: 2
    explain: "TTA = ack - page = 02:24 - 02:19 = 5 daqiqa. 12 daqiqa TTD (aniqlash vaqti), 45 daqiqa TTM (mitigation), 1 soat 33 daqiqa TTR. Har biri boshqa jarayonning yaxshi yoki yomon ekanini ko'rsatadi: TTD monitoring sifatini, TTA on-call tizimini, TTM tayyorgarlik va rollback imkonini."
  - q: "Incident'ning 20-daqiqasida uchta muhandis bir vaqtda `worker`ni qayta ishga tushirdi, biri esa konfiguratsiyani o'zgartirdi. Xatolar aralashib ketdi va kim nima qilgani noma'lum. SRE kitobi tamoyiliga ko'ra nima yetishmadi?"
    options:
      - "Odam soni: restart va konfiguratsiyani parallel tekshirish uchun ko'proq muhandis kerak edi"
      - "Aniq rollar: tizimni faqat Operations lead o'zgartiradi, IC ishni taqsimlab muvofiqlashtiradi"
      - "Tezroq yangilanadigan dashboard: shunda har kim boshqalar o'zgarishining ta'sirini ko'rardi"
      - "Umumiy huquq: har muhandis o'z taxminini darhol production'da sinashi, keyin aytishi kerak edi"
    answer: 1
    explain: "SRE kitobi incident paytida tizimni faqat Operations guruhi o'zgartirishini, Incident Command umumiy rasm va ish taqsimotiga javob berishini va jonli incident hujjati bo'lishini aytadi. Parallel o'zgarishlar sababni yashiradi va tiklashni qiyinlashtiradi. Ko'proq odam rollar bo'lmasa chalkashlikni oshiradi."
  - q: "Jamoa 8 kishi, bir hafta primary on-call. Bir haftalik tarixda: 30 page, ulardan 7 tasida harakat kerak bo'ldi. SRE kitobi bo'yicha qaysi xulosa to'g'ri?"
    options:
      - "Yuklama normal: kuniga 4 ga yaqin page on-call uchun odatiy hol"
      - "Page'lar ko'pi shovqin: ularni simptomga bog'lab kamaytirish kerak"
      - "Asosiy muammo jamoa kichikligida: odam qo'shilsa, shovqin o'zi hal bo'ladi"
      - "Page'larni email'ga o'tkazish yetarli, alert'larni tahlil qilish shart emas"
    answer: 1
    explain: "Kitob page'lar harakat talab qiladigan va SLO'ga tahdid soladigan simptomga bog'langan bo'lishi, alert va incident nisbati 1:1 ga yaqin bo'lishi kerakligini aytadi. 23 ta keraksiz page navbatchi tunini va diqqatini yeydi. Jamoani kengaytirish yuklamani bo'ladi, lekin shovqin sababini yo'qotmaydi. Email'ga o'tkazish page ahamiyatini yo'qotadi, lekin mantiqni hal qilmaydi."
  - q: "Escalation policy: primary (5 daqiqa kutish), secondary (5 daqiqa), manager (10 daqiqa). Primary uxlab qoldi, secondary page'dan 2 daqiqada ack qildi. Page boshlanganidan qancha vaqt o'tib birinchi ack bo'ladi?"
    options:
      - "2 daqiqa, chunki secondary 2 daqiqada ack qildi"
      - "7 daqiqa: 5 daqiqa kutish va 2 daqiqa"
      - "10 daqiqa: ikkala kutish vaqti 5 + 5"
      - "12 daqiqa: kutish 5 + 5 va 2 daqiqa"
    answer: 1
    explain: "Secondary primary uchun belgilangan 5 daqiqa tugagach pagelanadi, o'z 2 daqiqasi unga qo'shiladi: 5 + 2 = 7. 2 daqiqa secondary'ni darhol pagelagan bo'lardi (parallel chaqiruv). 10 va 12 daqiqa manager darajasi yoki noto'g'ri hisob. Kutish vaqtlari kamayishi TTA'ni kamaytiradi, lekin yolg'on page'lar ko'payadi."
  - q: "30 ta incident'ning o'rtacha tiklanish vaqti (MTTR) 35 daqiqa, median 15 daqiqa. Ikkita incident 4 va 7 soat davom etgan. Rahbar 'MTTR 35 dan 20 gacha tushsin' maqsadini qo'ymoqchi. Nima xato?"
    options:
      - "Hech narsa: o'rtacha barcha incident'larni hisobga olgani uchun eng adolatli maqsad"
      - "Og'ir dumli taqsimotda o'rtacha aldaydi: median va p90 ga qarab, dumni alohida ko'rish"
      - "Median'ni maqsad qilish kerak, chunki u har doim o'rtachadan katta va qattiqroq"
      - "MTTR emas, incident sonini kamaytirish kerak: shunda o'rtacha o'zi 20 ga tushadi"
    answer: 1
    explain: "Incident davomiyligi ko'pincha o'ng tomonga cho'zilgan: bir nechta uzoq hodisa o'rtachani sezilarli ko'taradi. Median tipik holatni, p90 yomon holatni ko'rsatadi. dora.dev ham tiklanishni o'rtacha emas, median bilan beradi va metrikani maqsadga aylantirishdan ogohlantiradi (1-dars)."
  - q: "Ertalab 04:30 da incident'ning 3-soatida Incident Commander charchagan. Jamoa nima qilishi kerak?"
    options:
      - "IC oxirigacha qolishi kerak, chunki incident kontekstini faqat u to'liq biladi"
      - "Yangi IC eski hujjatni yopib, chalkashmaslik uchun incident'ni yangidan boshlashi"
      - "IC dam olguncha incident'ni vaqtincha yopib, ertalab yana qayta ochish kerak"
      - "Aniq jonli handoff qilish: yangi IC tayinlanib, uni tasdiqlagach eski IC ketadi"
    answer: 3
    explain: "SRE kitobi aniq va jonli topshirishni talab qiladi: komandirlik yangi odamga ochiq e'lon qilinadi va eski komandir yangisi tasdiqlagunga qadar ketmaydi. Jonli hujjat topshirishni yengillashtiradi. Charchagan IC'ni ushlab turish xato qarorlarga olib keladi, incident'ni yopish muammoni hal qilmaydi."
task:
  title: "Incident ko'rsatkichlari, percentile va eskalatsiya"
  prompt: |
    Uchta funksiya yozing:

    - `metrics(tl)` - incident vaqt chizig'idan (hodisalar `{ at, type }`, `at` soniyada, tartibi aralash bo'lishi mumkin) to'rtta ko'rsatkichni soniyada qaytaradi: `ttd = page - impact`, `tta = ack - page`, `ttm = mitigated - impact`, `ttr = resolved - impact`. Hodisani turi bo'yicha toping.
    - `percentile(xs, p)` - nearest-rank percentile: tartiblangan ro'yxatda `ceil(p / 100 * n)`-chi (1 dan boshlab) element. Asl massivni o'zgartirmang.
    - `firstAck(policy, responders)` - eskalatsiya siyosati: `i`-qadam oldingi qadamlarning `wait` yig'indisi vaqtida pagelanadi, `responders[who]` shu odam pagedan necha soniyadan keyin ack qilishi (`null` yoki yo'q bo'lsa hech qachon). Eng erta ack'ni `{ who, at }` ko'rinishida qaytaring, hech kim ack qilmasa `null`.

    Starter ko'rsatkichlarni hodisa indeksi bo'yicha oladi va TTA'ni noto'g'ri hisoblaydi, percentile o'rniga o'rtachani beradi, eskalatsiyada esa faqat birinchi qadamga qaraydi.
  lang: ts
  starter: |
    type Ev = { at: number; type: "impact" | "page" | "ack" | "mitigated" | "resolved" }; // at: soniya
    type Step = { who: string; wait: number };

    // Incident vaqt chizig'idan ko'rsatkichlar (soniyada):
    // ttd = page - impact, tta = ack - page, ttm = mitigated - impact, ttr = resolved - impact.
    // Hodisalar tartiblanmagan bo'lishi mumkin: tur bo'yicha toping.
    function metrics(tl: Ev[]): { ttd: number; tta: number; ttm: number; ttr: number } {
      // TODO
      const at = (i: number) => tl[i].at;
      return { ttd: at(1) - at(0), tta: at(2) - at(0), ttm: at(3) - at(0), ttr: at(4) - at(0) };
    }

    // Nearest-rank percentile: tartiblangan ro'yxatda ceil(p/100 * n) - o'rindagi (1 dan boshlab) element.
    function percentile(xs: number[], p: number): number {
      // TODO
      return xs.reduce((a, b) => a + b, 0) / xs.length;
    }

    // Eskalatsiya: i-qadam oldingi qadamlarning wait yig'indisi vaqtida pagelanadi.
    // responders[who] = page'dan necha soniyadan keyin ack qiladi (null yoki yo'q = hech qachon).
    // Eng erta ack ({ who, at }) yoki hech kim ack qilmasa null.
    function firstAck(policy: Step[], responders: Record<string, number | null>): { who: string; at: number } | null {
      // TODO
      const r = responders[policy[0].who];
      return r === null || r === undefined ? null : { who: policy[0].who, at: r };
    }

    const tl: Ev[] = [
      { at: 0, type: "impact" }, { at: 720, type: "page" }, { at: 1020, type: "ack" }, { at: 2700, type: "mitigated" }, { at: 5580, type: "resolved" },
    ];
    console.log(metrics(tl));
    console.log("p50:", percentile([15, 3, 9, 40, 1], 50));
    console.log(firstAck([{ who: "primary", wait: 300 }, { who: "secondary", wait: 300 }], { primary: null, secondary: 120 }));
  solution: |
    type Ev = { at: number; type: "impact" | "page" | "ack" | "mitigated" | "resolved" }; // at: soniya
    type Step = { who: string; wait: number };

    // Incident vaqt chizig'idan ko'rsatkichlar (soniyada):
    // ttd = page - impact, tta = ack - page, ttm = mitigated - impact, ttr = resolved - impact.
    // Hodisalar tartiblanmagan bo'lishi mumkin: tur bo'yicha toping.
    function metrics(tl: Ev[]): { ttd: number; tta: number; ttm: number; ttr: number } {
      const at = (type: Ev["type"]) => tl.find((e) => e.type === type)!.at;
      return { ttd: at("page") - at("impact"), tta: at("ack") - at("page"), ttm: at("mitigated") - at("impact"), ttr: at("resolved") - at("impact") };
    }

    // Nearest-rank percentile: tartiblangan ro'yxatda ceil(p/100 * n) - o'rindagi (1 dan boshlab) element.
    function percentile(xs: number[], p: number): number {
      const s = [...xs].sort((a, b) => a - b);
      return s[Math.max(1, Math.ceil((p / 100) * s.length)) - 1];
    }

    // Eskalatsiya: i-qadam oldingi qadamlarning wait yig'indisi vaqtida pagelanadi.
    // responders[who] = page'dan necha soniyadan keyin ack qiladi (null yoki yo'q = hech qachon).
    // Eng erta ack ({ who, at }) yoki hech kim ack qilmasa null.
    function firstAck(policy: Step[], responders: Record<string, number | null>): { who: string; at: number } | null {
      let start = 0;
      let best: { who: string; at: number } | null = null;
      for (const s of policy) {
        const d = responders[s.who];
        if (d !== null && d !== undefined && (best === null || start + d < best.at)) best = { who: s.who, at: start + d };
        start += s.wait;
      }
      return best;
    }

    const tl: Ev[] = [
      { at: 0, type: "impact" }, { at: 720, type: "page" }, { at: 1020, type: "ack" }, { at: 2700, type: "mitigated" }, { at: 5580, type: "resolved" },
    ];
    console.log(metrics(tl));
    console.log("p50:", percentile([15, 3, 9, 40, 1], 50));
    console.log(firstAck([{ who: "primary", wait: 300 }, { who: "secondary", wait: 300 }], { primary: null, secondary: 120 }));
  solutionNotes: |
    - Ko'rsatkichlar turli boshlang'ich nuqtalardan hisoblanadi: TTD va TTM, TTR impact'dan, TTA esa page'dan. Hammasini impact'dan hisoblash TTA'ni TTD bilan aralashtiradi.
    - Hodisalarni indeks bo'yicha emas tur bo'yicha toping: real jurnalda ularning tartibi va soni har xil bo'ladi.
    - Nearest-rank percentile interpolatsiya qilmaydi: ro'yxatdagi haqiqiy qiymatni qaytaradi. `[...xs].sort(...)` asl massivni saqlaydi, sonlar uchun `(a, b) => a - b` kerak.
    - Eskalatsiyada oldingi qadam ack qilmasa ham u keyin ack qilishi mumkin. Eng erta ack'ni olish uchun hamma qadam `start + delay` bo'yicha solishtiriladi: kech uyg'ongan primary secondary'dan oldin bo'lmasa, secondary yutadi.
  checklist:
    - "Ko'rsatkichlar hodisa turi bo'yicha, to'g'ri boshlang'ich nuqtadan hisoblanadi"
    - "percentile nearest-rank, asl massiv o'zgarmaydi"
    - "Eskalatsiya qadamlarining boshlanish vaqti wait yig'indisi"
    - "Eng erta ack tanlanadi, hech kim ack qilmasa null"
---

## Muammo

Dushanba 02:19 da `ErrorBudgetBurn` alert'i page berdi (107-dars). Navbatchi muhandis telefonni ko'rdi, laptopni ochdi va `ingest-api` dashboard'ida 5xx o'sishini ko'rdi. Keyingi 20 daqiqada nima bo'ldi: u o'zi `worker`ni qayta ishga tushirdi, ikkinchi muhandis (kimdir chaqirgan) konfiguratsiyani o'zgartirdi, uchinchisi Slack'da "nima bo'lyapti?" deb so'radi, mijozlar yordami (support) esa hech narsa bilmagani uchun "tekshirmoqdamiz" deb javob berdi. Kim qaror qilayotgani, hozir nima qilinayotgani va mijozga nima deyilgani aniq emas edi. Xatolar 02:52 da `worker` eski versiyaga qaytarilgach to'xtadi, lekin keyin hech kim "nima uchun aynan shu qaror" ni tiklay olmadi, chunki hech narsa yozilmagan edi.

Bu texnik muammo emas, **tashkiliy**. Alert tizimi (108-dars) odamni uyg'otdi. Lekin uyg'ongan odam yolg'iz, rolsiz va protokolsiz. Ikkinchi tomoni: o'sha navbatchi o'tgan hafta 14 marta uyg'otilgan edi, shulardan 11 tasida qiladigan ish yo'q edi. Charchagan odam kechasi tez va to'g'ri qaror qabul qila olmaydi. On-call va incident response shu ikki muammoni tizimga soladi: kim, qachon, qanday yuklama bilan javob beradi va incident paytida ish qanday tashkil etiladi.

## Asosiy g'oya

### On-call tizimi

**On-call** servisni uyg'otuvchi alert'larga javob berishga mas'ul navbatchilik. Tizim to'rt qismdan iborat:

- **Jadval (rotation):** kim qachon navbatchi. Odatda primary va secondary, bir hafta yoki 12 soatlik smena.
- **Escalation policy:** primary belgilangan vaqt ichida ack qilmasa, page secondary'ga, undan keyin menejerga o'tadi. Bu "uxlab qolgan telefon" va "tarmoqsiz hudud" muammosini hal qiladi.
- **Aniq javob vaqti:** SRE kitobiga ko'ra foydalanuvchiga ko'rinadigan yoki vaqt bo'yicha kritik servislarda odatda 5 daqiqa, kamroq sezgir tizimlarda 30 daqiqa. 99.99% availability chorakda 13 daqiqa atrofida downtime degani, shuning uchun javob daqiqalar bilan o'lchanadi.
- **Runbook:** har page uchun "birinchi nima qilish kerak" hujjati: tekshiriladigan dashboard, mashhur sabablar, xavfsiz harakatlar (rollback, scale). Alert annotation'iga havola qilinadi (108-dars).

SRE kitobi navbatchilik **yuklamasiga** aniq chegara qo'yadi: SRE vaqtining kamida 50% i muhandislik ishiga ketadi, navbatchilikka esa umumiy vaqtning ko'pi bilan 25% i ajratiladi. Bir hududli jamoada kamida 8 muhandis (haftalik smena, har kim oyda bir hafta), ikki hududli jamoada 6. Incident'ni qayta ishlash o'rtacha 6 soat oladi (tahlil va postmortem bilan), shuning uchun 12 soatlik smenada ko'pi bilan 2 ta incident bo'lishi kerak. Median ko'rsatkich kuniga 0 incident, 1 dan oshsa barqaror emas. Bundan tashqari har muhandis chorakda kamida bir-ikki marta navbatchi bo'lishi kerak: tajribasiz navbatchi incident paytida yo'qoladi.

### Incident: qachon e'lon qilinadi

Hamma alert incident emas. SRE kitobi incident e'lon qilish uchun oddiy mezonlarni beradi: shulardan biri bajarilsa e'lon qiling. Muammoni hal qilish uchun ikkinchi jamoa kerak bo'lsa, tashqi foydalanuvchi muammoni ko'rayotgan bo'lsa yoki bir soatlik jiddiy tahlildan keyin ham muammo hal qilinmagan bo'lsa. E'lon qilishning narxi past: keyin "kichik" deb pasaytirish mumkin, lekin e'lon qilinmagan katta incident'da rollar va yozuv yo'q.

**Severity** darajalari javob kuchini belgilaydi. Quyidagi jadval shu kursning namunasi, har jamoa o'zinikini yozadi:

| Daraja | Misol | Javob |
|---|---|---|
| SEV1 | hamma trekerlar ma'lumot yubora olmaydi, mijozlar ta'sirlangan | darhol page, IC va rollar, har 30 daqiqada yangilanish |
| SEV2 | ma'lumotlarning bir qismi kech keladi yoki bir mijoz guruhi ta'sirlangan | page, IC, ish vaqtida yangilanish |
| SEV3 | foydalanuvchiga sezilmaydigan nosozlik, budjet sekin yonmoqda | ticket, ish vaqtida |

### Rollar

SRE kitobi incident boshqaruvini to'rt rolga bo'ladi:

- **Incident Command (IC):** umumiy rasmni ushlaydi, ish taqsimlaydi, to'siqlarni olib tashlaydi. Boshqa roli tayinlanmagan hammasi IC'da.
- **Operations:** tizimni o'zgartiradigan yagona guruh. Operations lead IC bilan ishlaydi va asboblarni qo'llaydi.
- **Communications:** incident'ning "yuzi": jamoa va manfaatdorlarga muntazam yangilanish yuboradi.
- **Planning:** uzoq muddatli ishlar: bug ochish, handoff, keyin qaytarilishi kerak bo'lgan o'zgarishlarni yozib borish.

PagerDuty Incident Response hujjatlari xuddi shu g'oyani o'z nomlari bilan beradi: Incident Commander, Deputy, Scribe, Subject Matter Expert, Customer Liaison va Internal Liaison. Hujjat "Before / During / After" bo'limlariga bo'lingan: tayyorgarlik, incident paytidagi ishlar va undan keyingi tahlil. Kichik jamoada bir odam bir necha rolni bajarishi mumkin, lekin **IC alohida** bo'lishi kerak: IC bir vaqtda tizimni tuzatmaydi.

```mermaid
flowchart LR
    A["Alert page"] --> B{"Incident e'lon qilinadimi?"}
    B -- "yo'q" --> C["Oddiy ticket"]
    B -- "ha" --> D["IC tayinlanadi, severity belgilanadi"]
    D --> E["Mitigation: rollback, scale, feature flag"]
    E --> F["Barqarorlik monitoring"]
    F --> G["Incident yopiladi"]
    G --> H["Postmortem (110-dars)"]
```

### Samarali incident boshqaruvi

SRE kitobi to'rtta unsurni ajratadi: **rekursiv mas'uliyat bo'linishi** (har kim o'z rolida qoladi, ortiqcha yuklangan odam yordam so'raydi yoki sub-incident ochadi), **command post** (hamma biladigan joy: kanal yoki xona; kanal jurnali postmortem uchun foydali), **jonli incident hujjati** (IC yuritadi, jonli tahrir qilinadi, asosiy faktlar tepada) va **aniq jonli handoff** (yangi IC e'lon qilinadi, eski IC tasdiqlangunga qadar qoladi).

Eng muhim tamoyil: **avval mitigation, keyin root cause**. Mitigation foydalanuvchi ta'sirini to'xtatadigan harakat: rollback, trafikni boshqa regionga o'tkazish, feature flag'ni o'chirish, scale. Sababni topish kechroq, xotirjam sharoitda (110-dars). Incident paytida "nega" ni qidirish ta'sirni uzaytiradi.

## Chuqurroq: ko'rsatkichlar va yuklama

**Vaqt ko'rsatkichlari.** Incident vaqt chizig'idan to'rt interval hisoblanadi:

| Ko'rsatkich | Formula | Nimani o'lchaydi |
|---|---|---|
| TTD (time to detect) | page - impact boshlanishi | monitoring va alert sifati |
| TTA (time to acknowledge) | ack - page | on-call tizimi va eskalatsiya |
| TTM (time to mitigate) | mitigated - impact | tayyorgarlik, runbook, rollback imkoni |
| TTR (time to resolve) | resolved - impact | to'liq tiklanish va monitoring |

MTTR atamasi ko'p ma'noli: "repair", "recovery", "respond", "resolve". Qaysi interval nazarda tutilganini yozing. DORA'ning bugungi nomi **failed deployment recovery time** (1-dars): faqat deploy sababli nosozlikdan tiklanish, median bilan. O'rtacha MTTR'ning kamchiligi: incident davomiyligi o'ng tomonga cho'zilgan taqsimot, ikkita uzoq hodisa o'rtachani ko'taradi, tipik holatni esa aks ettirmaydi.

**Incident'ning SLO narxi.** Har incident error budget yeydi (107-dars). 02:07 dan 02:52 gacha 30% xato (burn 300) 45 daqiqa davom etsa, 99.9% SLO'ning 30 kunlik budjetining 30% dan ko'pi yonadi. Shu raqam severity va postmortem majburiyatini asoslaydi.

**Yuklama.** Qisqa smenada ko'p page charchatadi, lekin page'ning sifati muhimroq: har page'da qiladigan ish bormi? SRE kitobi ko'rsatadi: page'lar actionable va SLO'ga tahdid soladigan simptomga bog'langan bo'lsin, shovqinli alert'lar alert-incident nisbati 1:1 ga yaqinlashguncha sozlansin. Kuniga 2 ta page ham, agar hammasi ish talab qilmasa, odamni charchatadi va "page alert'ga ishonmaslik"ni o'rgatadi.

**Eskalatsiya vaqtlari.** Qadamlar orasidagi kutish qisqa bo'lsa TTA kamayadi, lekin secondary va manager keraksiz uyg'onadi. Odatiy yondashuv: primary uchun 5-10 daqiqa, secondary uchun shuncha. Aniq qiymat jamoaning javob vaqtiga (5 yoki 30 daqiqa) bog'liq. Primary telefonda "Do Not Disturb" bo'lsa ham page o'tishi uchun on-call ilovasining kritik bildirishnoma ruxsatini tekshiring.

## Misol: incident vaqt chizig'i, eskalatsiya va yuklama

Haqiqiy asbob bu darsda shart emas: incident ma'lumotlari laboratoriya modelida beriladi, hisob esa oddiy. Birinchi blok: yuqoridagi dushanba tunidagi incident. Vaqt chizig'idan to'rt ko'rsatkichni va 99.9% SLO budjetining qancha qismi yonganini hisoblaymiz. Xato ulushi modelda 02:07-02:52 oralig'ida 30%, rollback'dan keyin 03:40 gacha 1% (qoldiq).

```ops run
// ingest-api incident'i (vaqt soniyada, 00:00 dan boshlab). Hammasi modelda yozilgan, real tizim emas.
const t = (hhmm: string) => { const [h, m] = hhmm.split(":").map(Number); return h * 3600 + m * 60; };
const timeline = [
  { at: t("02:07"), type: "impact", note: "worker Redis'ga ulana olmaydi, 5xx boshlandi" },
  { at: t("02:19"), type: "page", note: "ErrorBudgetBurn page yuborildi" },
  { at: t("02:24"), type: "ack", note: "primary on-call ko'rdi" },
  { at: t("02:31"), type: "declared", note: "SEV2 e'lon qilindi, IC tayinlandi" },
  { at: t("02:52"), type: "mitigated", note: "worker oldingi versiyaga qaytarildi (rollback)" },
  { at: t("03:40"), type: "resolved", note: "xatolar normaga tushdi, monitoring 45 daqiqa toza" },
];
const at = (type: string) => timeline.find((e) => e.type === type)!.at;
const m = {
  "TTD (impact -> page)": at("page") - at("impact"),
  "TTA (page -> ack)": at("ack") - at("page"),
  "TTM (impact -> mitigated)": at("mitigated") - at("impact"),
  "TTR (impact -> resolved)": at("resolved") - at("impact"),
};
ops.table(Object.entries(m).map(([metrika, s]) => ({ metrika, qiymat: ops.dur(s) })));
// Budjet: 02:00 dan boshlab daqiqalarda. 02:07-02:52: 30% xato, 02:52-03:40: 1% qoldiq, qolgan vaqt 0.02%
const sim = ops.slo.simulate({ objective: 0.999, window: "30d", duration: "3h", rps: 100,
  errorRatio: (min: number) => (min < 7 ? 0.0002 : min < 52 ? 0.3 : min < 100 ? 0.01 : 0.0002) });
console.log(`budjet sarfi: ${(sim.budgetConsumed * 100).toFixed(1)}% (30 kunlik SLO budjetidan)`);
```

```text
 metrika                   | qiymat
---------------------------+--------
 TTD (impact -> page)      | 12m
 TTA (page -> ack)         | 5m
 TTM (impact -> mitigated) | 45m
 TTR (impact -> resolved)  | 1h33m
budjet sarfi: 32.4% (30 kunlik SLO budjetidan)
```

TTD 12 daqiqa: page incident boshlanganidan 12 daqiqa o'tib keldi. 30% xato bilan 107-darsdagi 1h/5m qoidasi bir necha daqiqada yonishi kerak edi (14.4 x 0.1% = 1.44% chegarasi 1 soatlik oynada 3 daqiqa atrofida to'ladi), shuning uchun 12 daqiqa alert zanjirida kechikish bor degani: `for`, `group_wait` yoki bildirishnoma yetkazilishi. Postmortem shuni tekshiradi. TTA 5 daqiqa, javob vaqti chegarasi ichida. TTM 45 daqiqa, ya'ni foydalanuvchi ta'siri shu vaqt davom etdi. IC faqat 02:31 da e'lon qilindi: page'dan 12 daqiqa o'tgach. Bu bo'shliq (ack va e'londan keyin rollar) TTM'ni uzaytirgan bo'lishi mumkin. Eng muhimi oxirgi qator: incident bir oy budjetining 32.4% ini yeb qo'ydi, ya'ni shunday yana uchta incident oyning butun budjetini yeydi. Bu 107-dars policy'sida "budjet kam qolsa release'larni sekinlashtirish" qaroriga olib keladi.

Ikkinchi blok eskalatsiya siyosati: primary 5 daqiqa, secondary 5 daqiqa, manager 10 daqiqa. Har ssenariyda kim ack qilgani va qancha vaqt ketgani.

```ops run
type Step = { who: string; wait: number };
// Eskalatsiya: har qadam who ni pagelaydi, wait soniya ack bo'lmasa keyingisiga o'tadi.
// responders[who] = shaxs page'dan necha soniyadan keyin ack qiladi (null = umuman).
function firstAck(policy: Step[], responders: Record<string, number | null>) {
  let start = 0, best: { who: string; at: number } | null = null;
  for (const s of policy) {
    const d = responders[s.who];
    if (d !== null && d !== undefined && (best === null || start + d < best.at)) best = { who: s.who, at: start + d };
    start += s.wait;
  }
  return best;
}
const policy: Step[] = [{ who: "primary", wait: 300 }, { who: "secondary", wait: 300 }, { who: "manager", wait: 600 }];
const scenes: Record<string, Record<string, number | null>> = {
  "primary darhol (90 s)": { primary: 90, secondary: 60, manager: 30 },
  "primary uxlayapti": { primary: null, secondary: 120, manager: 30 },
  "primary kech (15 daqiqa), secondary 2 daqiqa": { primary: 900, secondary: 120, manager: null },
  "faqat manager": { primary: null, secondary: null, manager: 60 },
  "hech kim": { primary: null, secondary: null, manager: null },
};
ops.table(Object.entries(scenes).map(([nom, r]) => {
  const a = firstAck(policy, r);
  return { holat: nom, "kim ack qildi": a ? a.who : "-", "page'dan ack gacha": a ? ops.dur(a.at) : "hech kim" };
}));
```

```text
 holat                                        | kim ack qildi | page'dan ack gacha
----------------------------------------------+---------------+--------------------
 primary darhol (90 s)                        | primary       | 1m30s
 primary uxlayapti                            | secondary     | 7m
 primary kech (15 daqiqa), secondary 2 daqiqa | secondary     | 7m
 faqat manager                                | manager       | 11m
 hech kim                                     | -             | hech kim
```

Primary 90 soniyada ack qilsa, eskalatsiya ishlamaydi. Primary uxlasa secondary 5 daqiqa kutgandan keyin pagelanadi va 7 daqiqada ack bo'ladi. Primary 15 daqiqada uyg'onsa ham, secondary 7 daqiqada ack qilgani uchun u yutadi: kech uyg'ongan primary'ni kutish shart emas. "Hech kim" qatori eng xavfli: 20 daqiqadan keyin ham ack yo'q. Real tizimlarda (PagerDuty, Opsgenie) shu holat uchun oxirgi qadamda butun jamoaga yoki takroriy qo'ng'iroq bor. TTA'ni qisqartirish uchun qadam kutishlarini kamaytirish mumkin, lekin yolg'on eskalatsiya ko'payadi.

Uchinchi blok on-call yuklamasi. Model 14 kunlik page tarixini hosil qiladi (28 smena, 12 soatdan). Har alert turining "harakat kerak bo'ldi" ehtimoli modelning farazi: mos ravishda 5% dan 100% gacha.

```ops run
// Bir haftalik page tarixi (model): 14 kun x 2 smena (12 soat). Har page: alert nomi va "harakat kerak bo'ldimi".
const rnd = ops.prng(7);
const alertTypes = [
  { name: "HighErrorRate", w: 0.12, actionable: 0.95 },
  { name: "DiskUsageHigh", w: 0.18, actionable: 0.25 },
  { name: "PodRestartLoop", w: 0.30, actionable: 0.2 },
  { name: "QueueBacklog", w: 0.15, actionable: 0.6 },
  { name: "CertExpiry", w: 0.05, actionable: 1 },
  { name: "NodeCPU85", w: 0.20, actionable: 0.05 },
];
const pages: { shift: number; name: string; act: boolean }[] = [];
for (let shift = 0; shift < 28; shift++) {
  const n = Math.floor(rnd() * 7); // 0..6 page smenada
  for (let i = 0; i < n; i++) {
    let r = rnd(), pick = alertTypes[0];
    for (const a of alertTypes) { if (r < a.w) { pick = a; break; } r -= a.w; }
    pages.push({ shift, name: pick.name, act: rnd() < pick.actionable });
  }
}
const perShift = Array.from({ length: 28 }, (_, s) => pages.filter((p) => p.shift === s).length).sort((a, b) => a - b);
console.log(`jami page: ${pages.length}, smena boshiga o'rtacha ${(pages.length / 28).toFixed(1)}, median ${(perShift[13] + perShift[14]) / 2}, 2 dan ko'p bo'lgan smenalar: ${perShift.filter((x) => x > 2).length}/28`);
const by = new Map<string, { n: number; act: number }>();
for (const p of pages) { const e = by.get(p.name) ?? { n: 0, act: 0 }; e.n++; e.act += p.act ? 1 : 0; by.set(p.name, e); }
ops.table([...by].sort((a, b) => b[1].n - a[1].n).map(([name, e]) => ({ alert: name, page: e.n, "harakat kerak": e.act, "foydali ulush": `${Math.round((100 * e.act) / e.n)}%` })));
```

```text
jami page: 84, smena boshiga o'rtacha 3.0, median 3, 2 dan ko'p bo'lgan smenalar: 17/28
 alert          | page | harakat kerak | foydali ulush
----------------+------+---------------+---------------
 PodRestartLoop | 26   | 4             | 15%
 NodeCPU85      | 20   | 1             | 5%
 DiskUsageHigh  | 16   | 0             | 0%
 QueueBacklog   | 13   | 5             | 38%
 HighErrorRate  | 6    | 6             | 100%
 CertExpiry     | 3    | 3             | 100%
```

84 page 28 smenada: 28 smenaning 17 tasida (60% dan ko'pi) SRE kitobining "smenada 2 tadan oshmasin" chegarasi buzilgan. Jadvalga qarang: eng ko'p page beradigan `PodRestartLoop` va `NodeCPU85` da harakat kerak bo'lgan page 15% va 5%, `DiskUsageHigh` da 0%. Faqat `HighErrorRate` va `CertExpiry` page bo'lishga loyiq (100% foydali). Shu to'rt alert'ni (`PodRestartLoop`, `NodeCPU85`, `DiskUsageHigh`, `QueueBacklog`) ticket yoki dashboard'ga o'tkazish page sonini 84 dan 9 gacha tushirardi. Bu aynan Prometheus hujjati tavsiyasi: page faqat harakat kerak bo'lsa.

To'rtinchi blok: MTTR taqsimoti. 30 incident, shundan 28 tasi 3-25 daqiqada, ikkitasi 4 va 7 soatda tiklangan.

```ops run
// 30 incident: 28 tasi tez (3-25 daqiqa), 2 tasi uzoq (4 va 7 soat). O'rtacha va median.
const rnd = ops.prng(11);
const mins: number[] = [...Array.from({ length: 28 }, () => 3 + Math.floor(rnd() * 23)), 240, 420];
const mean = mins.reduce((a, b) => a + b, 0) / mins.length;
const s = [...mins].sort((a, b) => a - b);
const pct = (p: number) => s[Math.ceil((p / 100) * s.length) - 1];
ops.table([{ incident: s.length, "o'rtacha (MTTR)": `${mean.toFixed(0)} daq`, median: `${pct(50)} daq`, p90: `${pct(90)} daq`, max: `${s[s.length - 1]} daq` }]);
console.log("o'rtachadan tezroq tiklangan incident ulushi:", `${Math.round((100 * s.filter((x) => x < mean).length) / s.length)}%`);
const without = s.slice(0, -2);
console.log("ikki uzoq incident'siz o'rtacha:", `${(without.reduce((a, b) => a + b, 0) / without.length).toFixed(0)} daq`);
```

```text
 incident | o'rtacha (MTTR) | median | p90    | max
----------+-----------------+--------+--------+---------
 30       | 35 daq          | 15 daq | 22 daq | 420 daq
o'rtachadan tezroq tiklangan incident ulushi: 93%
ikki uzoq incident'siz o'rtacha: 14 daq
```

O'rtacha 35 daqiqa, median 15, p90 22. Incident'larning 93% i o'rtachadan tezroq tiklangan, chunki ikkita uzoq hodisa o'rtachani ko'taradi: ularsiz o'rtacha 14 daqiqa. "MTTR 20 daqiqagacha tushsin" maqsadi bu holatda ma'nosiz: ko'pchilik allaqachon 20 dan tez, muammo ikkita uzoq incident'da. Median va p90 ko'rsatish tipik holat va yomon holatni ajratadi, uzoq incident'lar esa alohida postmortem talab qiladi.

### Mashq: incident ko'rsatkichlari, percentile va eskalatsiya

Yuqoridagi hisoblarni o'zingiz yozing: vaqt chizig'idan to'rt ko'rsatkich, nearest-rank percentile va eskalatsiya siyosatidagi eng erta ack. Starter ko'rsatkichlarni indeks bo'yicha oladi va TTA'ni noto'g'ri hisoblaydi, percentile o'rniga o'rtachani beradi, eskalatsiyada esa faqat birinchi qadamga qaraydi.

```ops run
type Ev = { at: number; type: "impact" | "page" | "ack" | "mitigated" | "resolved" }; // at: soniya
type Step = { who: string; wait: number };

// Incident vaqt chizig'idan ko'rsatkichlar (soniyada):
// ttd = page - impact, tta = ack - page, ttm = mitigated - impact, ttr = resolved - impact.
// Hodisalar tartiblanmagan bo'lishi mumkin: tur bo'yicha toping.
function metrics(tl: Ev[]): { ttd: number; tta: number; ttm: number; ttr: number } {
  // TODO
  const at = (i: number) => tl[i].at;
  return { ttd: at(1) - at(0), tta: at(2) - at(0), ttm: at(3) - at(0), ttr: at(4) - at(0) };
}

// Nearest-rank percentile: tartiblangan ro'yxatda ceil(p/100 * n) - o'rindagi (1 dan boshlab) element.
function percentile(xs: number[], p: number): number {
  // TODO
  return xs.reduce((a, b) => a + b, 0) / xs.length;
}

// Eskalatsiya: i-qadam oldingi qadamlarning wait yig'indisi vaqtida pagelanadi.
// responders[who] = page'dan necha soniyadan keyin ack qiladi (null yoki yo'q = hech qachon).
// Eng erta ack ({ who, at }) yoki hech kim ack qilmasa null.
function firstAck(policy: Step[], responders: Record<string, number | null>): { who: string; at: number } | null {
  // TODO
  const r = responders[policy[0].who];
  return r === null || r === undefined ? null : { who: policy[0].who, at: r };
}

const tl: Ev[] = [
  { at: 0, type: "impact" }, { at: 720, type: "page" }, { at: 1020, type: "ack" }, { at: 2700, type: "mitigated" }, { at: 5580, type: "resolved" },
];
console.log(metrics(tl));
console.log("p50:", percentile([15, 3, 9, 40, 1], 50));
console.log(firstAck([{ who: "primary", wait: 300 }, { who: "secondary", wait: 300 }], { primary: null, secondary: 120 }));
```

```ops test
const evs = (a: number[]): Ev[] => ["impact", "page", "ack", "mitigated", "resolved"].map((type, i) => ({ at: a[i], type: type as Ev["type"] }));
const pol: Step[] = [{ who: "primary", wait: 300 }, { who: "secondary", wait: 300 }, { who: "manager", wait: 600 }];
check("ko'rsatkichlar: TTD, TTA, TTM, TTR", () => {
  const m = metrics(evs([0, 720, 1020, 2700, 5580]));
  return m.ttd === 720 && m.tta === 300 && m.ttm === 2700 && m.ttr === 5580;
});
check("hodisalar tartibi aralash bo'lsa ham tur bo'yicha topadi", () => {
  const e = evs([100, 400, 460, 1000, 3000]).reverse();
  const m = metrics(e);
  return m.ttd === 300 && m.tta === 60 && m.ttm === 900 && m.ttr === 2900;
});
check("percentile nearest-rank: [1,3,9,15,40] p50 = 9, p90 = 40", () => percentile([15, 3, 9, 40, 1], 50) === 9 && percentile([15, 3, 9, 40, 1], 90) === 40);
check("percentile: 10 element, p90 = 9-element, p100 = eng katta", () => percentile([1, 2, 3, 4, 5, 6, 7, 8, 9, 100], 90) === 9 && percentile([5, 1], 100) === 5);
check("primary ack qilsa u (page'dan 90 s)", () => { const a = firstAck(pol, { primary: 90, secondary: 60 }); return a?.who === "primary" && a.at === 90; });
check("primary uxlasa secondary: 300 + 120 = 420", () => { const a = firstAck(pol, { primary: null, secondary: 120, manager: 30 }); return a?.who === "secondary" && a.at === 420; });
check("primary juda kech (900 s) bo'lsa, secondary oldin ack qiladi", () => { const a = firstAck(pol, { primary: 900, secondary: 120 }); return a?.who === "secondary" && a.at === 420; });
check("hech kim ack qilmasa null; faqat manager: 600 + 60", () => firstAck(pol, {}) === null && firstAck(pol, { manager: 60 })?.at === 660);
```

## Qachon qo'llamaslik kerak

- **Hamma narsani incident qilmang.** Har alert uchun IC, rollar va jonli hujjat jamoani charchatadi. Mezonlar (customer-visible, ikkinchi jamoa kerak, bir soatdan oshdi) shu uchun. Kichik nosozlik oddiy ticket.
- **Kichik jamoada rasmiy rotation'ni majburlamang.** Ikki kishilik jamoada "haftalik primary va secondary" yuklamani 50% ga oshiradi. Bunday joyda yuklamani qisqartirish (kam, sifatli alert, avtomatik tiklash) va biznes bilan realistik javob vaqti haqida kelishuv kerak, 24/7 va'dasi emas.
- **Rollarni byurokratiyaga aylantirmang.** Rollar chalkashlikni kamaytirish uchun, hujjatlar uchun emas. Uch kishilik incident'da IC va Operations bo'lishi yetarli, qolgan rollarni IC qo'shimcha bajaradi.
- **MTTR'ni maqsadga aylantirmang.** Rahbar "MTTR 20 daqiqa" desa, jamoa incident'ni erta "yopadi" yoki uni ochmaydi. Ko'rsatkichni trend va tahlil uchun ishlating, reja uchun emas (1-dars).
- **Kimningdir aybi deb qaramang.** Navbatchi sekin ack qildi yoki noto'g'ri harakat qildi, deb jazolansa, keyingi incident'larda odamlar xabar bermay qo'yadi. Tizim va jarayonni tuzating (110-dars).
- **Sog'lom on-call o'rniga qahramonlikka tayanmang.** "U har doim hal qiladi" odam kamdan-kam tengsiz bo'lib, u ketganda tizim yiqiladi. Bilimni runbook va mashqlarga yozing.

## Production'da

- Alert'ga runbook havolasini va dashboard'ni qo'shing; page bilan keladigan ma'lumot navbatchini 5 daqiqada yo'naltirsin.
- Escalation policy'ni yozing va har chorakda sinab ko'ring: sun'iy page yuboring, secondary va manager telefoni ishlashini tekshiring.
- Severity jadvalini va incident e'lon qilish mezonlarini jamoa bilan kelishing. Nechta o'lchov bilan SEV1 bo'lishini oldindan aniqlang.
- Incident kanalini avtomatik oching (bot yoki skript): nomi `inc-YYYYMMDD-qisqa-nom`, ichida jonli hujjat shabloni (asosiy faktlar, vaqt chizig'i, rollar, qilingan harakatlar). Kanal jurnali postmortem manbai.
- IC va Operations'ni bir odam qilmang. Birinchi navbatchi odatda Operations, u IC tayinlashni so'raydi, yoki e'lon qilib IC bo'ladi va Operations'ni topshiradi.
- On-call yuklamasini oyda bir marta ko'ring: smenada page soni, har alert bo'yicha foydali ulush, tungi page'lar. SRE kitobi bo'yicha smenada ko'pi bilan 2 ta incident. Chegara oshsa, alert'larni tuzating, jamoani to'ldiring yoki yuklamani taqsimlang.
- TTD, TTA, TTM va TTR'ni incident hujjatidan avtomatik oling. Median va p90 bilan ko'rsating, o'rtacha bilan emas.
- Navbatchilik uchun kompensatsiya va dam olish: SRE kitobi vaqt yoki pul kompensatsiyasini tilga oladi. Kechasi uyg'otilgan odamga ertasi kuni dam berish qoidasini yozing.
- Mashqlar o'tkazing: tabletop (qog'ozda stsenariy) yoki jonli o'yin. Yangi navbatchini birinchi on-call'dan oldin shadow (kuzatuvchi) sifatida o'tkazing.

## Xulosa

- On-call tizimi: jadval, escalation policy, aniq javob vaqti (SRE kitobida 5 va 30 daqiqa) va runbook. Yuklama chegarasi: navbatchilik vaqtning 25% idan oshmasin, 12 soatlik smenada ko'pi bilan 2 incident.
- Incident e'lon qilish mezonlari oddiy: ikkinchi jamoa kerak, mijoz ko'ryapti yoki bir soatlik tahlil natija bermadi. Severity javob kuchini belgilaydi.
- Rollar (IC, Operations, Communications, Planning; PagerDuty'da Deputy, Scribe, SME, Liaison'lar) chalkashlikni kamaytiradi: tizimni faqat Operations o'zgartiradi, IC taqsimlaydi va jonli hujjat yuritiladi.
- Avval mitigation (rollback, flag, scale), root cause keyin; handoff aniq va jonli.
- TTD, TTA, TTM, TTR har biri boshqa jarayonni ko'rsatadi; o'rtacha MTTR og'ir dumli taqsimotda yolg'on gapiradi, median va p90 ishlating, maqsadga aylantirmang.
