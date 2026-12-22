---
n: 26
slug: qidiruv-tili
title: "Qidiruv tili: filter, stats, sort va timechart"
summary: "Savoldan so'rovga: pipe ko'rinishidagi qidiruv tilida filtr, agregatsiya, noyob qiymatlarni sanash, top va rare, vaqt bo'yicha grafik. SPL, KQL va ES|QL orasidagi farqlar, ustuvorlik va yo'q maydon xatolari, so'rov narxini kamaytirish. Laboratoriyada password spraying izi so'rov bilan topiladi."
duration: 45
sources:
  - id: spl-ref
    note: "search, stats, timechart, head buyruqlari; mantiqiy operatorlar ustuvorligi; != va NOT farqi"
  - id: kql-ref
    note: "pipe oqimi, katta-kichik harf sezgirligi, string operatorlari, summarize, bin, dcount, sort va take xulqi"
  - id: esql-ref
    note: "STATS BY, COUNT_DISTINCT taxminiyligi, SORT, LIMIT standart cheklovi, BUCKET"
quiz:
  - q: "`stats count by src` dan keyin so'rovda `user` ustunini ishlatib bo'ladimi?"
    options:
      - "Ha, chunki `stats` faqat `count` ustunini qo'shadi, hodisa maydonlari joyida qoladi"
      - "Yo'q: `stats` dan keyin natijada faqat guruh kaliti va hisoblangan ustunlar qoladi"
      - "Ha, `user` qiymati har `src` guruhining birinchi hodisasidan olinadi"
      - "Yo'q, guruh kaliti `src` ham yo'qoladi va yakka `count` qoladi"
    answer: 1
    explain: "Agregatsiya hodisalar ro'yxatini jamlama jadvalga aylantiradi. Kerakli maydonni `dc(user)` yoki `values(user)` kabi agregat sifatida yoki guruh kalitiga qo'shib oling."
  - q: "SPL qidiruv satrida `A B OR C` yozilgan. Splunk hujjatiga ko'ra `search` buyrug'i buni qanday o'qiydi?"
    options:
      - "(A va B) yoki C"
      - "A yoki (B va C)"
      - "(A yoki B) va C"
      - "A va (B yoki C)"
    answer: 3
    explain: "`search` buyrug'ida OR AND dan oldin hisoblanadi. `where` va `eval` ifodalarida tartib teskari. Qavs qo'yish ikkala holatda ham savolni bartaraf qiladi."
  - q: "SPL'da `status!=200` va `NOT status=200` farqi nima?"
    options:
      - "`!=` maydoni yo'q hodisani tashlaydi, `NOT` esa qaytaradi"
      - "Farqi yo'q: ikkalasi ham maydoni yo'q hodisalarni natijaga qo'shadi"
      - "`!=` maydoni yo'q hodisani ham qaytaradi, `NOT` esa ularni tashlab ketadi"
      - "`NOT` qiymatni son sifatida, `!=` esa har doim matn sifatida solishtiradi"
    answer: 0
    explain: "Splunk hujjati shu farqni alohida tushuntiradi. Maydoni yo'q hodisalar kerak bo'lsa `NOT`, faqat maydoni bor va boshqa qiymatlilar kerak bo'lsa `!=`."
  - q: "Har manbadan nechta turli akkauntga urinish bo'lganini sanash uchun qaysi agregat kerak?"
    options:
      - "`count`, chunki har urinish alohida akkaunt deb hisoblanadi"
      - "`values(user)`, chunki u akkauntlar ro'yxatini emas, sonini beradi"
      - "`dc(user)`, chunki u noyob akkauntlar sonini beradi"
      - "`count(user)`, chunki u har akkauntni faqat bir marta sanaydi"
    answer: 2
    explain: "`count` urinishlar sonini beradi: bitta akkauntga 100 urinish ham 100. Noyob akkauntlar soni uchun distinct count kerak."
  - q: "KQL'da `take 10` natijasi haqida qaysi gap to'g'ri?"
    options:
      - "Har doim eng yangi 10 qator, chunki KQL natijani vaqt bo'yicha saralab qaytaradi"
      - "10 tagacha qator, saralanmagan bo'lsa qaysilari kelishi noaniq"
      - "Butun natijadan statistik vakil bo'ladigan tasodifiy 10 qatorlik namuna"
      - "Birinchi ustun bo'yicha eng katta qiymatli 10 ta qator"
    answer: 1
    explain: "Microsoft hujjati `take` uchun tartib kafolatlanmasligini aytadi. Eng kattalari kerak bo'lsa `top` yoki `sort` ishlating."
  - q: "So'rov juda sekin. Birinchi navbatda nima qilish mantiqli?"
    options:
      - "`sort` ni boshiga ko'chirib, keyingi bosqichlarga tartiblangan ma'lumot berish"
      - "Filtrni `stats` dan keyinga o'tkazib, agregatsiyani bir marta bajarish"
      - "Vaqt oralig'ini kengaytirib, tizim keshidagi natijalardan ko'proq foydalanish"
      - "Vaqt oralig'ini va manba filtrini so'rov boshida iloji boricha tor qilib, erta qo'llash"
    answer: 3
    explain: "Keyingi bosqichlar qancha kam qator olsa, shuncha arzon. Vaqt va manba odatda indeks bo'yicha kesiladi."
task:
  title: "Spraying izini bitta so'rov bilan topish"
  prompt: |
    `sprayQuery()` funksiyasi `soc.q` tilidagi so'rovni qaytarsin. Natijada har qator bitta manba bo'lsin, ustunlari `src`, `tries` (muvaffaqiyatsiz urinishlar soni) va `users` (noyob akkauntlar soni).

    Faqat quyidagi manbalar qolsin:

    - `users` kamida 5;
    - `tries` `users` dan uch baravardan ko'p emas (bir akkauntga kam urinish).

    Qatorlar `users` bo'yicha kamayish tartibida bo'lsin. Faqat `source=idp` va `result=failure` hodisalarini hisoblang.
  lang: ts
  starter: |
    function sprayQuery(): string {
      // TODO: noyob akkauntlar, urinishlar soni, chegara va tartib
      return "source=idp result=failure | stats count by src";
    }

    const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["password-spray"] });
    soc.siem.print(soc.q(day.events, sprayQuery()));
  solution: |
    function sprayQuery(): string {
      return "source=idp result=failure | stats count as tries, dc(user) as users by src | where users>=5 and tries<=users*3 | sort -users";
    }

    const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["password-spray"] });
    soc.siem.print(soc.q(day.events, sprayQuery()));
  solutionNotes: |
    - Filtr agregatsiyadan oldin: `result=failure` kerakli qatorlarnigina qoldiradi.
    - `where` agregatsiyadan keyin: `users` va `tries` shu yerda paydo bo'ladi.
    - `tries<=users*3` bitta akkauntni ko'p marta sinashni (brute force) ajratadi, u boshqa qoida bilan ushlanadi.
    - Chegaralar (5 va 3) o'quv qiymati. Haqiqiy muhitda ular oddiy kunlar statistikasidan tanlanadi.
  checklist:
    - "avval filtr, keyin agregatsiya"
    - "noyob akkauntlar `dc` bilan sanaladi"
    - "chegara agregatsiyadan keyingi `where` da"
    - "natija `users` bo'yicha saralangan"
---

## Muammo

SIEM'da millionlab hodisa bor. Navbatchiga savol keladi: "tunda kimdir ko'p akkauntga parol sinadimi?" Tajribasiz tahlilchi `failure` so'zini qidiradi, minglab qator chiqadi va ularni ko'z bilan varaqlay boshlaydi. Bir soatdan keyin u bir nechta IP'ni eslab qoladi, lekin qaysi biri nechta akkauntni nishonga olganini ayta olmaydi. Savol to'g'ri edi, so'rov esa savolga javob bermadi: u hodisalarni ko'rsatdi, savol esa manbalar haqida edi.

Qidiruv tilini bilish buyruqlarni yodlash emas. Muhimi savolni bosqichlarga bo'lish: qaysi hodisalar, nima bo'yicha guruhlanadi, nima sanaladi, qaysi chegara javobni belgilaydi.

## Asosiy g'oya

SPL, KQL va ES|QL pipe ko'rinishidagi tillar: har bosqich oldingisining natijasini oladi va yangi jadval beradi. Microsoft KQL so'rovini ma'lumotni qayta ishlaydigan, faqat o'qiydigan so'rov deb ta'riflaydi, bosqichlar esa `|` belgisi bilan ulanadi. ES|QL ham pipe'li til. Umumiy shakl:

```mermaid
flowchart LR
  A["Manba va vaqt"] --> B["Filtr"] --> C["Hisoblangan maydon"] --> D["Agregatsiya"] --> E["Chegara"] --> F["Saralash va kesish"]
```

Savoldan so'rovga o'tish besh qadam:

1. **Manba:** qaysi log bu savolga javob bera oladi? Login uchun identity provayder.
2. **Filtr:** qaysi hodisalar hisobga kiradi? Muvaffaqiyatsiz urinishlar.
3. **Guruh:** javob kim yoki nima haqida? Har manba IP uchun.
4. **O'lchov:** nima sanaladi? Urinishlar va noyob akkauntlar.
5. **Chegara va tartib:** qaysi qiymat e'tiborga loyiq va nima tepada tursin?

Uch tilda bir xil g'oyaning nomlari:

| Vazifa | SPL | KQL | ES\|QL |
|---|---|---|---|
| Filtr | `search`, `where` | `where` | `WHERE` |
| Agregatsiya | `stats ... by` | `summarize ... by` | `STATS ... BY` |
| Noyob son | `distinct_count`, `estdc` | `dcount` | `COUNT_DISTINCT` |
| Vaqt qutilari | `timechart`, `bin` | `bin()` | `BUCKET` |
| Kesish | `head` | `take`, `top` | `LIMIT` |

Bu jadval tarjima lug'ati emas: nomi o'xshash buyruqlar boshqacha ishlashi mumkin. Quyida shunday farqlarning eng ko'p xato keltiradiganlari.

Laboratoriyadagi `soc.q` shu uchalasining hech biri emas. U SPL'ga o'xshash o'quv tili: bir nechta buyruqni (`where`, `eval`, `stats`, `timechart`, `top`, `rare`, `sort`, `head`, `dedup`) xotirada bajaradi.

## Chuqurroq: agregatsiya, tartib va narx

### Filtr va where

Birinchi bosqich hodisalarni tanlaydi. `where` esa maydonlar ustida ifoda hisoblaydi va ko'pincha agregatsiyadan keyin keladi: "`users` 5 dan katta bo'lsin" degan shartni guruhlashdan oldin yozib bo'lmaydi, chunki `users` hali mavjud emas. Ikkalasini chalkashtirish keng tarqalgan xato: chegarani filtrga qo'yish so'rovni bo'sh yoki ma'nosiz qiladi.

### stats va noyob son

`stats count by src` har manbaga bitta qator beradi. Splunk hujjati ta'rifi ham shunday: `by` maydonining har noyob qiymati uchun bitta qator. Shundan keyin asl hodisalar maydonlari yo'qoladi, faqat guruh kaliti va agregatlar qoladi.

Noyob son (distinct count) himoyachining eng kuchli o'lchovlaridan biri: bir manbadan nechta akkaunt, bir akkauntdan nechta davlat, bir hostdan nechta tashqi domen. Katta hajmda u qimmat, shuning uchun ba'zi tizimlar taxminiy hisoblaydi. KQL'da `dcount` baho qaytaradi va natija biroz farq qilishi mumkin; ES|QL'da `COUNT_DISTINCT` ham taxminiy, aniqlik parametri bilan (standart 3000, ko'pi bilan 40000); SPL'da `estdc` baho, `distinct_count` esa xotirani ko'p talab qilishi mumkin. Qoida chegarasi "aniq 5" bo'lsa, taxminiylik kichik sonlarda qanday xulq qilishini hujjatdan tekshiring. Laboratoriyada `dc` aniq sanaydi.

### top va rare

`top` eng ko'p uchragan qiymatlarni, `rare` eng kamlarini beradi. Himoyada `rare` qiziqroq: korxonada har kuni yuzlab marta ishga tushadigan dastur odatda tushunarli, bir marta uchragani esa savol tug'diradi. Lekin kam uchrash jinoyat emas: yangi o'rnatilgan dastur ham kam. `rare` tekshiruv ro'yxati beradi, hukm bermaydi.

Kam uchrashni guruh ichida baholash ko'pincha foydaliroq. Dispetcher stansiyasida odatiy dastur dasturchi noutbukida g'alati bo'lishi mumkin va aksincha. Shuning uchun `by host` yoki rol bo'yicha ajratish, yoki `stats dc(host) by Image` bilan "nechta qurilmada uchraydi" degan savolni berish umumiy sanoqdan aniqroq javob beradi. Bitta qurilmada yuz marta ishlagan noma'lum dastur ham, umumiy sanoqda ko'p bo'lsa-da, e'tiborga loyiq.

### timechart

Vaqt bo'yicha grafik "qachon" savoliga javob beradi. Soatlik urinishlar soni tunda birdan oshsa, jadvalda darhol ko'rinadi. SPL'da `timechart` split-by maydonida cheklovli sondagi seriyalarni saqlab, qolganlarini `OTHER` ga yig'adi (`useother=false` bilan o'chiriladi), shuning uchun grafikda yo'q qiymat ma'lumotda yo'q degani emas. KQL'da xuddi shu ish `summarize` ichida `bin()` bilan qilinadi: vaqt pastga yaxlitlanib qutilarga ajraladi. Quti kengligini tanlash natijani o'zgartiradi, buni 27-darsda ko'ramiz.

### Ustuvorlik, harf va yo'q maydon

Eng jim xatolar shu yerda:

- **Mantiqiy ustuvorlik.** Splunk'da `search` buyrug'i OR ni AND dan oldin hisoblaydi, `where` va `eval` esa AND ni OR dan oldin. NOT ikkalasida ham oldin. Laboratoriyada tartib `not`, `and`, `or`. Aralash shartda har doim qavs qo'ying.
- **Katta-kichik harf.** KQL'da nomlar, operatorlar va funksiyalar harfga sezgir; `==` sezgir, `=~` va `contains` sezgir emas. Splunk `search` standart holda sezgir emas, sezgir qidiruv uchun `CASE()` bor. ES|QL kalit so'zlari sezgir emas, `LIKE` esa sezgir. Laboratoriyada matn tengligi harfga qaramaydi, ammo guruhlash qaraydi: `Admin` va `admin` ikki alohida qator bo'ladi.
- **Yo'q maydon.** SPL'da `field!=x` maydoni yo'q hodisalarni tashlaydi, `NOT field=x` esa ularni ham qaytaradi. ES|QL `STATS` agregatlarda null qiymatlarni o'tkazib yuboradi. Laboratoriyada `stats ... by` kaliti yo'q qatorlarni tashlaydi.
- **Jim kesish.** ES|QL natijaga standart 1000 qator chegarasi qo'yadi, yuqori chegara sozlanadi (standart 10000). KQL'da `sort` standart holda kamayish, ES|QL'da o'sish tartibida. "Ro'yxatda yo'q" xulosasidan oldin natija kesilmaganini tekshiring.

### So'rovni tekshirish

So'rov xato bermasa, u to'g'ri degani emas. Uni bosqichma-bosqich quring va har bosqichdan keyin qator sonini yozib boring: filtrdan keyin 64, guruhlashdan keyin 4, chegaradan keyin 3. Kutilmagan son qayerda paydo bo'lganini shunda ko'rasiz. Ikkinchi usul: javobini oldindan biladigan kichik sintetik ma'lumot tuzing, masalan bitta manbadan 6 akkaunt, boshqasidan bitta akkauntga 40 urinish, va so'rov faqat birinchisini qaytarishini tekshiring. Laboratoriya mashqidagi testlar aynan shunday ishlaydi.

Uchinchisi: maydon nomi va qiymatlarini taxmin qilmang. Bir tizimda natija `failure`, boshqasida `Failed`, uchinchisida son kodi bo'ladi. Avval `stats count by result` kabi qisqa so'rov bilan mavjud qiymatlarni ko'ring. Normalizatsiya (24-dars) shu ishni har qoida uchun takrorlashdan qutqaradi.

### So'rov narxi

So'rov narxi asosan u o'qiydigan va oraliqda ushlab turadigan ma'lumot hajmiga bog'liq. Amaliy tartib:

- vaqt oralig'ini aniq bering, "butun tarix" standart bo'lmasin;
- manba yoki indeksni birinchi shartda yozing;
- filtrni `sort`, `dedup` va qimmat regex'dan oldin qo'ying;
- kerakli maydonlarni erta tanlang;
- boshida yulduzcha bilan qidirish (`*abc`) odatda indeksdan foydalana olmaydi, iloji bo'lsa aniq maydon va prefiks ishlating;
- tez-tez takrorlanadigan og'ir so'rovni jadval bo'yicha hisoblanadigan jamlamaga aylantiring.

Haqiqiy tezlikni faqat o'z tizimingizdagi o'lchov ko'rsatadi; laboratoriya hodisalari kichik va narxni ko'rsatmaydi.

## Misol: parol sochish izini so'rov bilan topish

> **Ta'lim maqsadida.** Password spraying bu yerda faqat sintetik logdagi iz sifatida berilgan. Ruxsatsiz kirishga urinish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin; log so'rovlarini faqat vakolatingiz doirasida bajaring (kurs talqini). Batafsil: 2-dars.

Avtoparkning bir kunlik hodisalari ichida tashqi manbalardan kirishga urinishlar bor. Besh qadamni ketma-ket qo'llaymiz.

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["password-spray"] });
const base = "source=idp result=failure";
console.log("muvaffaqiyatsiz urinishlar:", soc.q(day.events, base).length);
soc.siem.print(soc.q(day.events, base + " | stats count as tries, dc(user) as users by src | sort -users"));
```

```text
muvaffaqiyatsiz urinishlar: 64
 src          | tries | users
--------------+-------+-------
 203.0.113.11 | 26    | 22
 203.0.113.13 | 22    | 19
 203.0.113.12 | 12    | 9
 198.51.100.2 | 4     | 4
```

Birinchi qadam 64 hodisa beradi, ularni bittalab o'qish mumkin, lekin real tashkilotda bu son minglab bo'ladi. Agregatsiyadan keyin savol bir qarashda ko'rinadi: uch manba ko'p turli akkauntga urinishlar qilgan, har akkauntga bittadan yoki shunga yaqin. To'rtinchi manbada urinishlar kam: bu oddiy parol xatolariga o'xshaydi.

Endi vaqt. Soat bo'yicha jadval hujum oynasini ko'rsatadi.

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["password-spray"] });
soc.siem.print(soc.q(day.events, "source=idp | timechart span=1h count by result | head 7"));
soc.siem.print(soc.q(day.events, "source=sysmon EventID=1 | top limit=3 Image"));
```

```text
 time                 | t          | failure | success
----------------------+------------+---------+---------
 2026-03-10T00:00:00Z | 1773100800 | 32      | 1
 2026-03-10T01:00:00Z | 1773104400 | 28      | 6
 2026-03-10T02:00:00Z | 1773108000 | 0       | 0
 2026-03-10T03:00:00Z | 1773111600 | 0       | 11
 2026-03-10T04:00:00Z | 1773115200 | 0       | 14
 2026-03-10T05:00:00Z | 1773118800 | 1       | 0
 2026-03-10T06:00:00Z | 1773122400 | 1       | 0
 Image                                                       | count | percent
-------------------------------------------------------------+-------+---------
 C:\Program Files\Avtopark\Dispatch\dispatch.exe             | 47    | 18.217
 C:\Program Files\Microsoft Office\root\Office16\WINWORD.EXE | 36    | 13.953
 C:\Program Files\Microsoft Office\root\Office16\OUTLOOK.EXE | 35    | 13.566
```

Vaqt UTC'da: 00:00 va 01:00 kataklari Toshkentda 05:00-07:00. Muvaffaqiyatsiz urinishlar shu ikki erta tonggi soatga to'plangan, keyingi soatlarda esa yakka holatlar. Jadvaldagi bo'sh soatlar nol bilan ko'rsatiladi: model `count` uchun bo'sh qutilarni to'ldiradi. Ikkinchi jadval `top` ni jarayon logida ko'rsatadi: eng ko'p ishga tushgan dasturlar odatiy ofis va dispetcherlik ilovalari.

Muvaffaqiyatsiz urinishlar topildi, lekin eng muhim savol qoldi: ulardan biri muvaffaqiyatli tugadimi? Shu uch manbadan `result=success` bor-yo'qligini alohida so'rang. Bu kunda bitta akkaunt, `m.ergasheva`, `203.0.113.11` manzilidan kirgan. Hujum urinishlarini sanash ogohlantirish beradi, muvaffaqiyatni tekshirish esa hodisa darajasini o'zgartiradi (85-dars).

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["password-spray"] });
soc.siem.print(soc.q(day.events, "source=idp result=success src=203.0.113.* | stats count, values(app) as apps by user, src"));
```

```text
 user        | src          | count | apps
-------------+--------------+-------+-------------
 m.ergasheva | 203.0.113.11 | 2     | pochta, vpn
```

E'tibor bering: bu so'rov birinchisidan boshqacha qurildi. Avval shubhali manbalar ma'lum, keyin ular atrofidagi muvaffaqiyatli hodisalar so'raladi. Tergovda so'rovlar shunday zanjir bo'ladi: bir javobdagi qiymat keyingi so'rovning filtriga aylanadi.

### Uch tuzoq bir so'rovda

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["password-spray"] });
const n = (query: string) => soc.q(day.events, query).length;
console.log("qavssiz:", n("source=windows EventID=4625 or EventID=4624 LogonType=3"));
console.log("qavsli: ", n("source=windows (EventID=4625 or EventID=4624) LogonType=3"));
console.log("reason!=bad-password:    ", n("source=idp reason!=bad-password"));
console.log("not reason=bad-password: ", n("source=idp not reason=bad-password"));
console.log("reason=BAD-PASSWORD:     ", n("source=idp reason=BAD-PASSWORD"));
```

```text
qavssiz: 95
qavsli:  91
reason!=bad-password:     0
not reason=bad-password:  50
reason=BAD-PASSWORD:      64
```

Qavssiz so'rov to'rt qator ortiqcha qaytaradi: `or` ning chap tomonida `LogonType=3` sharti qo'llanmadi. `reason` maydoni faqat muvaffaqiyatsiz hodisalarda bor, shuning uchun `!=` hech narsa topmaydi, `not` esa maydoni yo'q muvaffaqiyatli loginlarni qaytaradi. Uchinchi tuzoqda katta harf natijaga ta'sir qilmadi, bu laboratoriya xulqi; boshqa tilda boshqacha bo'lishi mumkin.

### Mashq: chegarani so'rovga yozish

Birinchi jadvalni aniqlash shartiga aylantiring.

```soc run
function sprayQuery(): string {
  // TODO: noyob akkauntlar, urinishlar soni, chegara va tartib
  return "source=idp result=failure | stats count by src";
}

const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["password-spray"] });
soc.siem.print(soc.q(day.events, sprayQuery()));
```

```soc test
const run = (events: any[]) => soc.q(events, sprayQuery()) as any[];
const d1 = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["password-spray"] });
const d2 = soc.day({ date: "2026-04-02", seed: 11, scenarios: ["password-spray", "ssh-bruteforce"] });
const mk = (src: string, user: string, i: number) => ({ id: `x${src}-${i}`, t: i, time: "", source: "idp" as const, src, user, data: { result: "failure" } });
const synth = [
  ...Array.from({ length: 6 }, (_, i) => mk("192.0.2.1", `u${i}`, i)),
  ...Array.from({ length: 40 }, (_, i) => mk("192.0.2.2", "bitta", i)),
  ...Array.from({ length: 4 }, (_, i) => mk("192.0.2.3", `v${i}`, i)),
  ...Array.from({ length: 8 }, (_, i) => mk("192.0.2.4", `w${i}`, i)),
];
check("kun ichida uch manba topiladi", () => run(d1.events).map((r) => r.src).sort().join() === "203.0.113.11,203.0.113.12,203.0.113.13");
check("ustunlar tries va users", () => run(d1.events).every((r) => r.tries >= r.users && r.users >= 5));
check("users bo'yicha kamayish tartibi", () => run(synth).map((r) => r.src).join() === "192.0.2.4,192.0.2.1");
check("bitta akkauntga ko'p urinish kirmaydi", () => run(synth).every((r) => r.src !== "192.0.2.2"));
check("boshqa kunda ham ishlaydi", () => run(d2.events).length >= 1 && run(d2.events).every((r) => r.tries <= r.users * 3));
```

## Qachon qo'llamaslik kerak

**Bitta so'rov bilan hamma savolga javob bermoqchi bo'lmang.** Uzun, o'nlab shartli so'rovni hech kim tekshira olmaydi. Kashfiyot uchun qisqa so'rovlar ketma-ketligi yaxshiroq, qoida uchun esa sharhlangan va testli so'rov (35-dars).

**Agregatsiya o'rnini bosmaydigan joyda uni ishlatmang.** Tergovda hodisalar ketma-ketligi muhim bo'lsa, `stats` vaqt tartibini yo'q qiladi. Avval vaqt bo'yicha saralangan xom hodisalarni ko'ring.

**So'rov natijasini isbot deb qabul qilmang.** Bo'sh natija log kelmayotganini, maydon nomi xatosini yoki vaqt mintaqasi chalkashligini ham anglatishi mumkin (30-dars).

**Tajriba uchun og'ir so'rovni ishlab turgan klasterda butun tarixga yubormang.** Kichik oraliqda sinab, keyin kengaytiring.

## Amalda nima qilish kerak

- Har so'rovdan oldin savolni bir gapda yozing va javob "kim" yoki "nima" haqida ekanini belgilang.
- Aralash `or` va `and` da qavsni majburiy qoida qiling.
- Muhim maydonlarda yo'q qiymatlar ulushini `not field=*` turidagi tekshiruv bilan o'lchang va tilingizda u qanday yozilishini hujjatdan aniqlang.
- Yangi qoidani oddiy kunlar ma'lumotida ishga tushirib, nechta qator chiqishini sanang.
- Foydali so'rovlarni izoh, egasi va kutilgan natija bilan umumiy joyda saqlang.

## Xulosa

- So'rov savoldan boshlanadi: manba, filtr, guruh, o'lchov, chegara va tartib.
- `stats` hodisalarni jamlama jadvalga aylantiradi; chegaralar undan keyingi `where` da yoziladi.
- Distinct count, `top`, `rare` va vaqt bo'yicha grafik himoyachining asosiy o'lchovlari; ba'zi tizimlarda noyob son taxminiy.
- SPL, KQL va ES|QL ustuvorlik, harf sezgirligi, yo'q maydon va natija chegarasida farq qiladi.
- Erta filtr va tor vaqt oralig'i so'rovni arzonlashtiradi.
- Keyingi dars: vaqt oynalari, ya'ni "ko'p" deganda qancha vaqt ichida ko'p ekani.
