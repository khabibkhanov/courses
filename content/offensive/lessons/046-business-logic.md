---
n: 46
slug: business-logic
title: "Business logic testlari va qo'lda tahlilning o'rni"
summary: "Skaner ko'rmaydigan sinf: biznes qoidalarini hujjat va suhbatdan yig'ish, suiiste'mol holatlari, qiymat chegaralari, holat mashinasini sakrab o'tish, takrorlash va parallel so'rovlar (WSTG 4.10, CWE-840, ASVS 5.0). Laboratoriyada manfiy masofali reys va boshlanmagan reysni yakunlash ta'sirsiz tasdiqlanadi, access log'dan ketma-ketlik qoidasi yoziladi va modul yakunlanadi."
duration: 50
sources:
  - id: wstg-busl
    note: "4.10 Business Logic Testing: 4.10.0 kirish (skaner aniqlay olmaydi, ssenariyga bog'liq), 4.10.1-4.10.9 testlar, 4.10.6 ish oqimini chetlab o'tish"
  - id: cwe-840
    note: "CWE-840 Business Logic Errors toifasi: ko'pincha qonuniy funksiyalardan foydalanadi va avtomatik topish qiyin"
  - id: asvs
    note: "ASVS 5.0.0 V2 Validation and Business Logic bo'limi"
quiz:
  - q: "Nega biznes mantiq xatolarini umumiy skaner ko'pincha topmaydi?"
    options:
      - "So'rov texnik to'g'ri, xato faqat biznes qoidasi bilan solishtirganda ko'rinadi"
      - "Skaner HTTPS orqali ishlaydigan ilovaning mantiqiy so'rovlarini o'qiy olmaydi"
      - "Bunday xatolar faqat frontend kodida bo'ladi, skaner esa serverni sinaydi"
      - "Ularning har biri CVE ro'yxatida bor, lekin skaner bazasi odatda eskirgan"
    answer: 0
    explain: "Skaner manfiy masofa yoki tartib buzilishi noto'g'ri ekanini bilmaydi: bu qoidani mijoz biladi. WSTG kirishi va CWE-840 shu sababni aytadi."
  - q: "Biznes mantiq testini rejalashtirishda birinchi qadam?"
    options:
      - "Har bir son maydoniga eng katta qiymatni yuborib, server javobini kuzatish"
      - "Qoida va holat o'tishlarini egasi bilan yig'ib, buzilish zararini yozish"
      - "Ilova kodini to'liq qayta yozib, qoidalarni bir joyga jamlab chiqish"
      - "Har bir endpoint'da rate limit bor-yo'qligini ko'p so'rov bilan sinash"
    answer: 1
    explain: "Qoidasiz \"noto'g'ri\" tushunchasi yo'q. Zarar tavsifi test tartibini va jiddiylikni belgilaydi."
  - q: "Reys `planned` holatida, `complete` so'rovi `200` qaytardi. Bu qaysi test va nima uchun muhim?"
    options:
      - "`WSTG-INPV-05`: SQL injection, chunki so'rov bazadagi holatni o'zgartirdi"
      - "Muammo emas: `200` javobi server amalni to'g'ri bajarganini bildiradi"
      - "`WSTG-CLNT-07`: CORS, chunki so'rov kutilmagan vaqtda qabul qilindi"
      - "`WSTG-BUSL-06`: ish oqimi sakraldi, soxta reysga hisob yozilishi mumkin"
    answer: 3
    explain: "Server holat o'tishini majburlamagan. Ta'sir texnik emas, biznesdagi: soxta yakunlangan reyslar."
  - q: "Manfiy masofa rad etilmaydi. Qaysi tuzatish to'g'ri?"
    options:
      - "Frontend formasida `min=0` qo'yish: foydalanuvchi manfiy son kirita olmaydi"
      - "Manfiy qiymatlarni log va hisobotlarda yashirib, mijozga ko'rsatmaslik"
      - "Serverda biznes chegarasini va mavjud yozuvlarni tekshirishni qo'shish"
      - "Endpoint'ga rate limit qo'yish: manfiy qiymatli so'rovlar soni kamayadi"
    answer: 2
    explain: "Mijoz tomoni nazorat emas. Chegara serverda, ma'lumot bazasi cheklovi (`CHECK`) bilan mustahkamlanadi va allaqachon yozilgan noto'g'ri qiymatlar ham ko'riladi."
  - q: "Bir martalik chegirma kodi ikki parallel so'rov bilan ikki marta qo'llanishini tekshirmoqchisiz. Nima qilinadi?"
    options:
      - "Production'da yuzlab parallel so'rov yuborib, natijani real kodda tekshirish"
      - "Kod ko'rigi va test muhitida kichik nazoratli sinov, keyin tozalash"
      - "Sinalmaydi: parallel so'rovlar biznes mantiq testlari qatoriga kirmaydi"
      - "Faqat skaner ishga tushiriladi: u parallel holatni o'zi aniqlab beradi"
    answer: 1
    explain: "Parallel holat (race condition, AppSec 72-dars) haqiqiy pul va ma'lumotga ta'sir qilishi mumkin. Kichik hajm, ruxsat va tozalash shart."
  - q: "Himoyachi access log'da boshlanmagan reysning yakunlanishini qanday topadi?"
    options:
      - "`500` javoblarni sanaydi: boshlanmagan reysni yakunlash xato qaytaradi"
      - "Sertifikat va TLS ulanish yozuvlaridan so'rov yuborgan mijozni tekshiradi"
      - "Obyekt bo'yicha so'rov ketma-ketligini holat mashinasi bilan solishtiradi"
      - "Topib bo'lmaydi: har bir so'rov alohida qaralganda butunlay normal ko'rinadi"
    answer: 2
    explain: "Bitta so'rov normal ko'rinadi; buzilish ketma-ketlikda. Eng ishonchlisi server o'zi rad etilgan yoki g'ayritabiiy o'tishni hodisa sifatida yozishi."
task:
  title: "Holat o'tishlari nazorati"
  prompt: |
    `violations(events)` funksiyasini yozing. `events` - vaqt tartibidagi `{ trip, action }` ro'yxati, `action` - `"create"`, `"start"` yoki `"complete"`.

    Ruxsat etilgan yo'l: `create` (reys `planned`), `planned` dan `start` (`started`), `started` dan `complete` (`completed`). `create` ro'yxatda bo'lmagan reys `planned` deb boshlanadi. Har buzilgan hodisa uchun `"<trip>:<action>"` qaytaring. Buzilgan hodisa holatni o'zgartirsa ham, o'zgargan holatdan davom eting: `complete` har doim `completed`, `start` har doim `started` qiladi.

    Starter faqat `complete` ni hisoblaydi.
  lang: ts
  starter: |
    type Ev = { trip: string; action: "create" | "start" | "complete" };

    function violations(events: Ev[]): string[] {
      // TODO: har reys uchun holatni saqlang
      return events.filter((e) => e.action === "complete").map((e) => e.trip + ":" + e.action);
    }

    console.log(violations([{ trip: "t1", action: "start" }, { trip: "t1", action: "complete" }]));
  solution: |
    type Ev = { trip: string; action: "create" | "start" | "complete" };

    function violations(events: Ev[]): string[] {
      const state: Record<string, string> = {};
      const out: string[] = [];
      for (const e of events) {
        const s = state[e.trip] ?? "planned";
        const bad = (e.action === "start" && s !== "planned") || (e.action === "complete" && s !== "started");
        if (bad) out.push(e.trip + ":" + e.action);
        state[e.trip] = e.action === "create" ? "planned" : e.action === "start" ? "started" : "completed";
      }
      return out;
    }

    console.log(violations([{ trip: "t1", action: "start" }, { trip: "t1", action: "complete" }]));
  solutionNotes: |
    - Holat reys bo'yicha alohida saqlanadi.
    - `complete` faqat `started` dan: `planned` dan ham, `completed` dan takror ham buzilish.
    - Buzilishdan keyin holatni yangilash bitta xatoni zanjirga aylantirmaydi.
    - Xuddi shu jadval server tomonda bo'lsa, buzilish yuz bermaydi: aniqlash qoidasi va tuzatish bitta modelga tayanadi.
  checklist:
    - "to'g'ri ketma-ketlikda bo'sh ro'yxat"
    - "planned dan complete buzilish"
    - "takroriy complete buzilish"
    - "reyslar holati aralashmaydi"
---

## Muammo

Avtopark MChJ reys uchun mijozga hisob yozadi: masofa va holat hisob-kitobga kiradi. Skaner hisoboti toza: injection yo'q, TLS joyida. Ammo dispetcher masofaga `-5` yozsa nima bo'ladi? Boshlanmagan reysni "yakunlangan" deb belgilasa-chi? Ikkala so'rov ham sintaksis jihatidan to'g'ri, autentifikatsiyadan o'tgan va `201` yoki `200` oladi. Zarar faqat oy oxirida hisoblar mos kelmaganda ko'rinadi.

WSTG biznes mantiq bo'limi kirishida aytadi: bunday zaiflikni skaner aniqlay olmaydi, u testerning mahorati va ijodiga tayanadi. CWE-840 (Business Logic Errors) toifasi ham qonuniy funksiyalardan foydalanadigan, avtomatik topish qiyin xatolar haqida. Mexanizmlarni AppSec kursining 71-darsida (biznes mantiq) va 72-darsida (race condition) ko'rgansiz. Bu dars 5-modulni yakunlaydi: asbob nimani beradi, odam nimani qo'shadi va ikkalasini hisobotda qanday birlashtiriladi.

## Asosiy g'oya

### Qoidadan testga

Biznes mantiq testining kirishi payload emas, **qoida**. Ularni hujjat, interfeys, ma'lumotlar modeli va eng muhimi, biznes egasi bilan suhbatdan yig'ing. Har qoida uchun uch savol: kim buzishi mumkin, qanday qadam bilan va zarar nima.

| Qoida | Suiiste'mol holati | WSTG v4.2 |
|---|---|---|
| Masofa musbat va mantiqiy chegarada | manfiy yoki juda katta qiymat | `WSTG-BUSL-01` |
| Faqat o'z mashinasiga reys | boshqa tenant mashinasini ko'rsatish | `WSTG-BUSL-02`, `ATHZ-04` |
| Yakunlangan reys o'zgarmaydi | yopilgan yozuvni o'zgartirish | `WSTG-BUSL-03` |
| Amal bir marta | takroriy yoki parallel so'rov | `WSTG-BUSL-05` |
| `planned` -> `started` -> `completed` | qadamni sakrab o'tish | `WSTG-BUSL-06` |
| Ommaviy amal cheklangan | oqimni avtomatlashtirish | `WSTG-BUSL-07` |

4.10 bo'limida yana jarayon vaqti (`BUSL-04`) va fayl yuklash testlari (`BUSL-08`, `09`) bor; fayl yuklash mexanizmi AppSec 76-darsida.

### Suiiste'mol holati

Funksional test "foydalanuvchi shunday qilsa, ishlaydimi" deb so'raydi. **Misuse case** (suiiste'mol holati) "foydalanuvchi buni noto'g'ri tartibda, qiymatda yoki sonda qilsa, nima bo'ladi" deb so'raydi. Uni rol nuqtai nazaridan yozing: insofsiz dispetcher, mijoz kompaniyasining administratori, chetdagi anonim. Har biri uchun motivatsiya boshqa: dispetcher hisobotni chiroyli ko'rsatishni, mijoz hisobni kamaytirishni xohlashi mumkin.

### Holat mashinasi

Ko'p biznes obyektining holati bor. Laboratoriyadagi reys:

```mermaid
stateDiagram-v2
  [*] --> planned: create
  planned --> started: start
  started --> completed: complete
```

Testda faqat ruxsat etilgan o'qlarni emas, **hamma juftlikni** ko'ring: har holatdan har amal. 3 holat va 2 amal uchun 6 katak, ulardan 2 tasi ruxsat, 4 tasi rad bo'lishi kerak. Bu jadval testni tugallanganlik mezoniga ega qiladi.

### Biznes egasidan nima so'rash kerak

Yarim soatlik suhbat ko'pincha soatlab sinovdan ko'proq beradi. Foydali savollar:

- Qaysi amal pulga, hisobotga yoki tashqi tizimga ta'sir qiladi?
- Qaysi yozuv bir marta yaratilgach o'zgarmasligi kerak, kim istisno qila oladi?
- Qaysi qadamlar tartibi majburiy, qaysilari shunchaki odat?
- Oldin qanday firibgarlik yoki tushunmovchilik bo'lgan?
- Noto'g'ri yozuv qachon va kim tomonidan payqaladi?

Oxirgi savol jiddiylikni belgilaydi. Darhol ko'rinadigan va oson bekor qilinadigan xato bilan oylik hisobgacha jim yotadigan xato bir xil emas. Javoblarni test rejasiga qoida sifatida yozing va mijozdan tasdiqlatib oling: keyin "bu xato emas, xususiyat" degan bahs shu hujjat bilan yechiladi. Rejaga sinov uchun ruxsat etilgan obyektlar va tozalash tartibini ham kiriting.

## Chuqurroq: qiymatlar, takror va qo'lda tahlil

### Chegaraviy qiymatlar

Raqam maydonida tekshiriladigan sinflar: nol, manfiy, kasr, juda katta, chegara (masalan maksimum va maksimum+1), tipni almashtirish (satr, massiv, `null`). Sanada: o'tmish, uzoq kelajak, boshlanishi tugashidan keyin. Pul va miqdorda: yaxlitlash va valyuta. Har sinf uchun kutilgan javob qoidadan keladi, "server nima qilsa shu" emas. Qabul qilingan g'alati qiymatni keyin qaysi hisob-kitob o'qishini kuzating: zarar ko'pincha keyingi bosqichda paydo bo'ladi.

### Takror va parallel so'rov

Bir martalik amal (chegirma, to'lov tasdig'i, reys yopish) ikki yo'l bilan sinaladi: ketma-ket takrorlash (holat tekshiruvi bormi) va parallel yuborish (tekshirish va yozish orasidagi oyna bormi). Ikkinchisi race condition: uni proxy'dan bitta so'rovni qayta yuborish ko'rsatmaydi. Kod va tranzaksiya darajasini ko'rish, so'ng kelishilgan muhitda kichik sinov o'tkazish to'g'ri yo'l. Idempotency key bor-yo'qligi ham shu yerda tekshiriladi.

### Zanjirlar

Biznes mantiq xatosi ko'pincha boshqa topilma bilan birikib kuchayadi. Alohida past baholangan uchta narsa birga katta ta'sir berishi mumkin: hisob-faktura id'sining boshqa tenantga ochiqligi (42-dars), manfiy qiymat qabul qilinishi va o'zgarishlar audit log'ga yozilmasligi. Hisobotda har birini alohida topilma qiling, keyin qisqa "hujum yo'li" bo'limida qaysi tartibda birikishini va qaysi bittasini tuzatish zanjirni uzishini ko'rsating. Zanjirni faraz qilib yozayotgan bo'lsangiz, qaysi bo'g'in sinovda tasdiqlanmaganini ham ayting.

### Asbob va odam

| | Asbob (skaner, fuzzer) | Qo'lda tahlil |
|---|---|---|
| Kuchli tomoni | keng qamrov, takroriylik, ma'lum naqshlar | qoida, kontekst, zanjir, biznes ta'siri |
| Ko'rmaydi | niyat va egalik | katta hajmdagi bir xil tekshiruvni charchamasdan |
| Natija | gipotezalar | tasdiqlangan va ta'sirli topilmalar |

Amalda ikkalasi ketma-ket: asbob xaritani va oson topilmalarni beradi, odam vaqti qoidalar, avtorizatsiya va zanjirlarga ketadi. Loyiha rejasida qo'lda testga vaqtni alohida qator qilib ajrating; aks holda u "vaqt qolsa" ga aylanadi.

### Sinov rejasining shakli

Qoidalar yig'ilgach, har biriga bitta qator yozing: qoida, kim buzishi mumkin, so'rov ketma-ketligi, kutilgan javob, nazorat so'rovi va tozalash. Nazorat so'rovi qonuniy yo'lning ishlashini ko'rsatadi: agar to'g'ri `start` ham rad etilsa, `complete` ning rad etilishi himoya emas, buzilgan endpoint. Har sinovdan oldin obyekt holatini `GET` bilan o'qib oling va keyin yana o'qing: javob `409` bo'lsa ham, yon ta'sir (yozuv, xabar, hisob) qolgan bo'lishi mumkin. Test obyektlari bir martalik ekanini unutmang: `completed` bo'lgan reys qaytmaydi, shuning uchun har ssenariy uchun alohida reys tayyorlang.

## Misol: reys qoidalarini sinash

> **Ta'lim maqsadida.** Chegaraviy qiymatli reys yaratish va holat o'tishini sakrash sinovi faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda egasining yozma ruxsati va scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2 (Kompyuter axborotidan ruxsatsiz foydalanish) va 278-4 (Kompyuter axborotini modifikatsiyalashtirish) moddalari doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

### Qiymatlar

`alfa` test dispetcheri bir nechta masofa qiymatini yuboradi. Kutilgan siyosat: musbat va mantiqiy chegarada.

```pt run
const lab = pt.lab();
const create = (distanceKm: unknown) => lab.web.request({ method: "POST", url: "/api/v1/trips", as: "alfa-disp", body: { vehicle: "veh-101", distanceKm } });
for (const km of [120, 0, -5, 1000000000, "abc"]) {
  const r = create(km);
  console.log(String(km).padStart(10), r.status, r.body.id ?? "rad etildi");
}
for (const f of lab.web.findings().filter((x: { category: string }) => x.category.includes("BUSL"))) console.log(f.id, f.category, "-", f.evidence.join("; "));
```

```text
       120 201 trip-701
         0 201 trip-702
        -5 201 trip-703
1000000000 201 trip-704
       abc 400 rad etildi
WEB-negative WSTG-BUSL-01 - POST /api/v1/trips distanceKm=-5 -> 201
```

Server faqat tipni tekshiradi. Model avtomatik ravishda faqat manfiy qiymatni topilmaga qo'shdi, lekin `0` va bir milliard km ham qabul qilindi: bularni odam ko'radi va qoida egasidan "maksimum qancha?" deb so'raydi. Asbob hisobotiga ko'r-ko'rona tayanmaslik sababi aynan shu. Yaratilgan to'rt reys test ma'lumoti: id'larini yozib oling va mijoz bilan tozalang.

### Ish oqimi

Endi holat o'tishlari. `trip-501` `planned`: avval `complete`, keyin `start`.

```pt run
const lab = pt.lab();
const act = (trip: string, action: string) => lab.web.request({ method: "POST", url: `/api/v1/trips/${trip}/${action}`, as: "alfa-disp" });
for (const [trip, action] of [["trip-501", "complete"], ["trip-501", "start"], ["trip-502", "complete"], ["trip-601", "complete"]]) {
  const r = act(trip, action);
  console.log(trip, action.padEnd(8), r.status, r.body.state ?? r.body.error);
}
for (const e of lab.eng.events({ source: "web" }).filter((x: { data: { path: string } }) => x.data.path.startsWith("/api/v1/trips")))
  console.log("log:", e.data.method, e.data.path, e.data.status, e.data.user);
```

```text
trip-501 complete 200 completed
trip-501 start    409 holat completed: faqat planned reys boshlanadi
trip-502 complete 409 reys allaqachon yakunlangan
trip-601 complete 404 Not Found
log: POST /api/v1/trips/trip-501/complete 200 alfa-disp
log: POST /api/v1/trips/trip-501/start 409 alfa-disp
log: POST /api/v1/trips/trip-502/complete 409 alfa-disp
log: POST /api/v1/trips/trip-601/complete 404 alfa-disp
```

Birinchi qator topilma (`WSTG-BUSL-06`): server `planned` dan `completed` ga o'tkazdi. Qolgan uchtasi negativ nazorat: takroriy yakunlash va yakunlangan reysni boshlash rad etiladi, begona reys esa ko'rinmaydi. Ya'ni kod ba'zi o'tishlarni tekshiradi va bittasini unutgan. Access log'dagi birinchi qator o'zi normal ko'rinadi: buzilishni faqat `trip-501` uchun oldin `start` yo'qligi ko'rsatadi.

### Mashq: holat o'tishlari nazorati

Ketma-ketlikni holat mashinasi bilan tekshiradigan funksiya yozing. Bu ham aniqlash qoidasi, ham tuzatish modeli.

```pt run
type Ev = { trip: string; action: "create" | "start" | "complete" };

function violations(events: Ev[]): string[] {
  // TODO: har reys uchun holatni saqlang
  return events.filter((e) => e.action === "complete").map((e) => e.trip + ":" + e.action);
}

console.log(violations([{ trip: "t1", action: "start" }, { trip: "t1", action: "complete" }]));
```

```pt test
type E = { trip: string; action: "create" | "start" | "complete" };
const run = (...s: string[]) => violations(s.map((x) => { const [trip, action] = x.split(":"); return { trip, action } as E; })).join();
check("to'g'ri yo'lda buzilish yo'q", () => run("t1:create", "t1:start", "t1:complete") === "");
check("sakrab o'tish topiladi", () => run("t2:create", "t2:complete") === "t2:complete");
check("takroriy yakunlash", () => run("t3:start", "t3:complete", "t3:complete") === "t3:complete");
check("yakunlangandan keyin start", () => run("t4:start", "t4:complete", "t4:start") === "t4:start");
check("reyslar aralashmaydi", () => run("a:start", "b:complete", "a:complete") === "b:complete");
```

**Qamrov.** Sinagan qoidalaringiz ro'yxatini natijasi bilan hisobotga kiriting, topilma bo'lmaganlarini ham. Shunda mijoz qaysi qoida tekshirilganini va qaysi biri umuman ko'rilmaganini biladi.

## Qachon qo'llamaslik kerak

**Haqiqiy pul, buyurtma yoki xabar bilan sinamang.** Qoida buzilsa, oqibati ham haqiqiy. Test obyektlari va kelishilgan summa kerak; iloji bo'lmasa, staging.

**Yaratgan ma'lumotingizni tashlab ketmang.** Manfiy masofali reys oylik hisobga kirishi mumkin. Id'larni yozing va tozalashni mijoz bilan kelishing.

**Parallel so'rovlarni hajm bilan oshirmang.** Race condition isboti uchun kichik son yetadi; ortiqchasi yuklama va 278-5 xavfi.

**Qoidani o'zingiz o'ylab topmang.** "Menimcha bu noto'g'ri" topilma emas: biznes egasi tasdiqlamaguncha savol sifatida yozing.

**Biznes testini skaner bilan almashtirmang** va aksincha: ma'lum zaifliklarni qo'lda izlash vaqtni behuda sarflaydi.

## Himoyachi nuqtai nazaridan

**Tuzatish.** Qoidalar serverda, bir joyda: sxema va domen validatsiyasi, holat mashinasi va ma'lumotlar bazasi cheklovlari. O'tishni bitta shartli yozuv bilan qiling (`UPDATE trips SET state = 'completed' WHERE id = $1 AND state = 'started'`): o'zgargan qator nol bo'lsa, `409`. Bu takror va parallel so'rovni ham yopadi. ASVS 5.0 ning `V2 Validation and Business Logic` bo'limi talablarni tekshiruv ro'yxati sifatida beradi.

**Aniqlash.** Rad etilgan o'tishlar va g'ayritabiiy qiymatlarni domen hodisasi sifatida yozing (kim, obyekt, oldingi holat, so'ralgan amal). Kunlik solishtiruv (masofa va GPS telemetriya, yakunlangan reys va boshlanish yozuvi) access log ko'rmagan narsani ochadi.

**Hisobot.** Biznes tilida: "Dispetcher boshlanmagan reysni yakunlay oladi; natijada bajarilmagan xizmat uchun hisob yozilishi mumkin." Keyin so'rovlar ketma-ketligi, nazorat so'rovlari, tuzatish va retest (11-modul).

**Retest.** Retestda sinov faqat buzilgan o'qni takrorlamaydi: butun olti katakli jadval qayta yuriladi, chunki tuzatish to'g'ri o'tishlardan birini ham yopib qo'yishi mumkin. Manfiy, nol va juda katta qiymat uchun kelishilgan javob (`400` yoki `422`) alohida tekshiriladi, avval yozilgan noto'g'ri yozuvlar bilan nima qilingani so'raladi. Topilma faqat shu uch narsa tasdiqlangach yopiladi.

### 5-modul yakuni

Web baholash oqimi: WSTG rejasi (37), proxy (38), xarita (39), authentication (40), session (41), authorization (42), injection (43), client-side (44), API (45) va biznes mantiq (46). Har bosqichda bir xil qoida: kutilgan xulqni oldindan yozing, eng kam so'rov bilan isbotlang, o'zgartirganingizni tozalang, himoyachi nimani ko'rishini ko'rsating.

## Xulosa

- Biznes mantiq testi qoidadan boshlanadi; skaner qoidani bilmaydi.
- Holat mashinasining har holat va amal juftligini sinang; chegaraviy qiymatlarni sinflarga bo'ling.
- Asbob topmagan yoki topilmaga qo'shmagan g'alati xulqni odam ko'radi.
- Sinov ma'lumotini yozib oling va tozalang; pul va xabarga tegadigan amallar staging'da.
- Keyingi modul parol va autentifikatsiyani baholashga o'tadi.
