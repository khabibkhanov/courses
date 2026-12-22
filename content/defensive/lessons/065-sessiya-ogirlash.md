---
n: 65
slug: sessiya-ogirlash
title: "MFA va sessiya o'g'irlash: push fatigue, impossible travel va token replay"
summary: "MFA'dan keyingi hujum izlari: ketma-ket push rad javoblari, imkonsiz safar tezligi (haversine), interaktiv kirishsiz sessiya. VPN va mobil tarmoqdagi false positive, sessiyani bekor qilishning haqiqiy tartibi va phishing'ga chidamli MFA."
duration: 60
sources:
  - id: attack-t1621
    note: "T1621: MFA so'rovlarini ko'plab yaratish (push bombing) ta'rifi"
  - id: attack-t1539
    note: "T1539: web sessiya cookie'sini o'g'irlash, adversary-in-the-middle proxy orqali ham"
  - id: attack-t1550-004
    note: "T1550.004: o'g'irlangan cookie bilan kirish, MFA'ni chetlab o'tishi va sessiya muddati davomida ishlashi"
  - id: cisa-phishing-resistant-mfa
    note: "Phishing'ga chidamli MFA (FIDO/WebAuthn, PKI), push bombing va raqam moslashtirish"
  - id: entra-risk
    note: "Entra ID Protection risk aniqlashlari: atypical travel, impossible travel, anomalous token va ularda false positive"
  - id: entra-revoke
    note: "Favqulodda ruxsatni bekor qilish: access token va refresh token muddati, continuous access evaluation"
quiz:
  - q: "Bitta foydalanuvchiga 14 daqiqada 14 ta push so'rovi keldi, hammasi rad etildi, keyin o'sha manbadan bittasi tasdiqlandi. Nima xulosa chiqadi?"
    options:
      - "Foydalanuvchi tugmani adashib bosgan: 14 ta rad javobi uning hushyorligini ko'rsatadi, alertni yopish kerak"
      - "MFA oxirgi so'rovgacha ishlagan, akkaunt uchun faqat foydalanuvchiga eslatma yuborish yetarli"
      - "Parol buzilgan, sessiya begona bo'lishi mumkin: sessiyani bekor qilish, parol almashtirish, amallarni tekshirish"
      - "So'rovlar bitta manbadan kelgan, shuning uchun shu IP'ni bloklash sessiyani ham uzadi va hodisa yopiladi"
    answer: 2
    explain: "Bu oqimda push parol to'g'ri kiritilgandan keyin keladi, shuning uchun parol buzilgan deb hisoblanadi. Tasdiqlash esa bosimga chidolmaslik natijasi bo'lishi mumkin. IP bloklash berilgan sessiyani o'chirmaydi."
  - q: "Xodim ofisdan kirdi, 20 daqiqadan keyin VPN provayder manzilidan (boshqa mamlakat) kirdi. Impossible travel chiqdi va `excused` = `VPN`. To'g'ri yondashuv?"
    options:
      - "`excused` qo'yilgani uchun alertni false positive deb yopish va shu foydalanuvchini istisnoga qo'shish"
      - "VPN kompaniyaniki yoki begonaligini, qurilma tanishligini va MFA qanday o'tganini tekshirish"
      - "Tezlik chegaradan oshgani isbot, akkauntni darhol bloklab, keyin foydalanuvchidan so'rash"
      - "Geolokatsiyani qoidadan olib tashlab, faqat muvaffaqiyatsiz MFA natijalarini kuzatishda davom etish"
    answer: 1
    explain: "`excused` - geolokatsiya ishonchsiz degani, xavfsiz degani emas: hujumchi ham VPN ishlatadi. Qaror qurilma, MFA turi va keyingi harakatlar asosida qabul qilinadi."
  - q: "Parol almashtirildi, lekin o'g'irlangan refresh token bekor qilinmadi. Modelda nima bo'ladi?"
    options:
      - "Parol almashgan zahoti hamma token bekor bo'ladi va hujumchining sessiyasi darhol tugaydi"
      - "Access token muddati tugagach refresh token ham u bilan birga tugaydi va sessiya shu bilan yopiladi"
      - "Keyingi access token olishda server yangi parolni so'raydi, shuning uchun eski refresh token ishlamaydi"
      - "Refresh token yashayveradi va yangi access token olib beraveradi: uni alohida bekor qilish kerak"
    answer: 3
    explain: "Parol almashtirish o'z-o'zidan sessiya va refresh tokenlarni bekor qilishi shart emas. Mahsulotga qarab farq qiladi, shuning uchun bekor qilish alohida, aniq qadam sifatida bajariladi va tekshiriladi."
  - q: "Sessiyalar bekor qilindi, lekin hujumchi yana 40 daqiqa ma'lumot o'qiy oldi. Eng ehtimoliy sabab?"
    options:
      - "Oldin berilgan access token muddati tugaguncha yaroqli va resurs bekor qilishni tekshirmaydi"
      - "Bekor qilish buyrug'i faqat interaktiv sessiyalarga ta'sir qiladi, token bilan ochilganiga emas"
      - "Bekor qilish MFA usuli almashtirilmaguncha kuchga kirmaydi, parol bosqichi esa ochiq qoladi"
      - "Resurs logidagi vaqt IdP soatidan 40 daqiqa orqada, aslida o'qish bekor qilishdan oldin bo'lgan"
    answer: 0
    explain: "Access token odatda markaziy serverga so'rov yubormasdan tekshiriladigan qisqa muddatli ruxsat. Darhol to'xtashi uchun resurs bekor qilishni tekshirishi kerak (masalan continuous access evaluation)."
  - q: "Qaysi MFA turi phishing sahifasi orqali kodni yoki tasdiqni olib o'tishga eng chidamli?"
    options:
      - "SMS kod"
      - "Raqam moslashtirishsiz push"
      - "FIDO2 / WebAuthn kalit"
      - "Ilovadagi bir martalik kod"
    answer: 2
    explain: "FIDO2/WebAuthn javobni sayt domeniga bog'laydi, soxta domendagi sahifa undan foydalana olmaydi. Boshqa usullarda kod yoki tasdiq uchinchi tomon orqali uzatilishi mumkin."
  - q: "`sessionId` bitta, lekin IP ikki marta o'zgargan, qurilma va mamlakat bir xil. Bu signalni qanday baholaysiz?"
    options:
      - "Aniq token o'g'irligi: bitta `sessionId`da IP o'zgarishi boshqa mijoz tokenni ishlatayotganini isbotlaydi"
      - "Kuchsiz signal: mobil tarmoq va proxy ham IP'ni o'zgartiradi, shuning uchun boshqa belgilar bilan ko'riladi"
      - "Signal emas: qurilma va mamlakat bir xil bo'lsa, bunday sessiyani keyin ham tekshirish shart bo'lmaydi"
      - "Sessiya cookie'si muddati tugab qayta berilgan: IP faqat yangi cookie olinganda almashadi"
    answer: 1
    explain: "IP o'zgarishi yolg'iz o'zi ko'p qonuniy sabablarga ega. Kuchli signal bir nechta o'lchov birga o'zgarishi yoki sessiyaning interaktiv kirishsiz paydo bo'lishi."
task:
  title: "Push so'rovlari seriyasini baholash"
  lang: ts
  prompt: |
    `pushVerdict(events, window, min)` funksiyasini yozing. `events` - bitta foydalanuvchining MFA hodisalari `{ t, src, mfa }` (`mfa`: `push-denied`, `push-timeout`, `push-approved`). Natija:

    - `buzilish`: `window` soniya ichida kamida `min` ta rad/javobsiz so'rov va oxirgisidan keyin `window` ichida **o'sha manbadan** `push-approved`;
    - `urinish`: rad seriyasi bor, lekin bunday tasdiq yo'q;
    - `shovqin`: seriya yo'q.

    Seriya - ketma-ket hodisalar orasi `window`dan oshmaydigan rad javoblari to'plami.
  starter: |
    type M = { t: number; src: string; mfa: string };

    function pushVerdict(events: M[], window = 600, min = 5): "buzilish" | "urinish" | "shovqin" {
      // TODO: seriyani toping, keyin tasdiq manbasini tekshiring
      const denied = events.filter((e) => e.mfa !== "push-approved");
      return denied.length >= min ? "buzilish" : "shovqin";
    }

    const ev = soc.day({ scenarios: ["mfa-fatigue"] }).of("idp").filter((e) => e.user === "n.yusupova" && String(e.data.mfa).startsWith("push"));
    console.log(pushVerdict(ev.map((e) => ({ t: e.t, src: e.src!, mfa: String(e.data.mfa) }))));
  solution: |
    type M = { t: number; src: string; mfa: string };

    function pushVerdict(events: M[], window = 600, min = 5): "buzilish" | "urinish" | "shovqin" {
      const sorted = [...events].sort((a, b) => a.t - b.t);
      const series: M[][] = [];
      for (const e of sorted.filter((x) => x.mfa === "push-denied" || x.mfa === "push-timeout")) {
        const last = series[series.length - 1];
        if (last && e.t - last[last.length - 1].t <= window) last.push(e);
        else series.push([e]);
      }
      const big = series.filter((s) => s.length >= min);
      if (!big.length) return "shovqin";
      const hit = big.some((s) => {
        const end = s[s.length - 1];
        const srcs = new Set(s.map((e) => e.src));
        return sorted.some((a) => a.mfa === "push-approved" && a.t > end.t && a.t <= end.t + window && srcs.has(a.src));
      });
      return hit ? "buzilish" : "urinish";
    }

    const ev = soc.day({ scenarios: ["mfa-fatigue"] }).of("idp").filter((e) => e.user === "n.yusupova" && String(e.data.mfa).startsWith("push"));
    console.log(pushVerdict(ev.map((e) => ({ t: e.t, src: e.src!, mfa: String(e.data.mfa) }))));
  solutionNotes: |
    - Seriya vaqt bo'yicha saralanib, orasi oynadan oshmaydigan to'plamlarga bo'linadi.
    - Tasdiq manbasi tekshiriladi: foydalanuvchining o'z qurilmasidan keyingi oddiy kirishi buzilish emas.
    - `urinish` ham incident boshlanishi: parol allaqachon to'g'ri, shuning uchun uni almashtirish kerak.
  checklist:
    - "Push rad javoblarini seriya sifatida sanadim"
    - "Tasdiq manbasi va qurilmasini tekshirdim"
    - "Impossible travel'da VPN va mobil izohni dalil bilan tekshirdim"
    - "Sessiya va tokenlarni bekor qilish rejasi yozildi"
    - "Phishing'ga chidamli MFA'ga o'tiladigan akkauntlar belgilandi"
---

## Muammo

Soat 23:00. Moliya direktorining telefoniga ketma-ket "kirishni tasdiqlaysizmi" so'rovi kelmoqda. O'n to'rtta rad javobidan keyin bittasi tasdiqlandi. MFA yoqilgan edi, parol murakkab edi, baribir akkaunt ochildi. Ertalab boshqa akkauntda hech qanday parol urinishi yo'q, hech qanday MFA so'rovi yo'q, lekin pochtada Singapurdan yaratilgan qoida paydo bo'lgan.

Ikkala holat ham "parolni mustahkamlash" bilan yechilmaydi. Birinchisida odamning chidami sinaldi, ikkinchisida MFA'dan keyin berilgan narsa - sessiya - o'g'irlandi. SOC bu ikkisini loglarda ko'rishi va to'g'ri tartibda javob qaytarishi kerak.

## Asosiy g'oya

MFA parol o'g'irlashning ko'p usulini kesadi, lekin zanjirda ikkita zaif joy qoladi:

1. **Tasdiqlash bosqichi.** Parol allaqachon to'g'ri bo'lsa, hujumchi so'rovni qayta-qayta yuboradi. ATT&CK buni `T1621` Multi-Factor Authentication Request Generation deb ataydi; kundalik nomi push fatigue yoki push bombing.
2. **Sessiya.** MFA faqat kirishda ishlaydi. Keyin server cookie yoki token beradi va u muddati davomida parol ham, MFA ham so'ramaydi. Cookie o'g'irlansa (`T1539`), u bilan kirish mumkin (`T1550.004`). O'g'irlik usullaridan biri - adversary-in-the-middle sahifa: foydalanuvchi haqiqiy kabi ko'rinadigan sahifada kiradi, oradagi tomon sessiyani oladi.

Mudofaa ham ikki qavatli: kirishni **phishing'ga chidamli** qilish (FIDO2/WebAuthn kalitlari yoki PKI, CISA ma'lumot varag'i shuni eng kuchli deb belgilaydi) va berilgan sessiyani kuzatish hamda bekor qila olish. Kirishni mustahkamlash raqam moslashtirish (number matching) va so'rovda joy hamda ilova ko'rsatish bilan ham yaxshilanadi, lekin phishing'ga chidamli usulning o'rnini bosmaydi.

## Chuqurroq: signal manbalari va ularning chegarasi

### Push seriyasi

IdP logida har MFA natijasi alohida: `push-approved`, `push-denied`, `push-timeout`. Qoida: qisqa oynada bir foydalanuvchiga bir nechta rad yoki javobsiz so'rov. Seriyadan keyingi tasdiq eng yuqori daraja. Muhim tushuncha: push ikkinchi bosqich bo'lsa, u parol to'g'ri kiritilgandan keyin yuboriladi, shuning uchun rad seriyasining o'zi ham parol buzilganini bildiradi. Parolsiz kirishda push birinchi bosqich bo'lishi mumkin, u holda bu xulosa chiqmaydi: avval IdP oqimini aniqlang.

### Impossible travel

Ikki muvaffaqiyatli kirish orasidagi masofani vaqtga bo'lsak, talab qilinadigan tezlik chiqadi. Masofa ikki koordinata orasidagi katta aylana bo'yicha **haversine** formulasi bilan hisoblanadi:

```text
h = sin^2(dlat/2) + cos(lat1) * cos(lat2) * sin^2(dlon/2)
d = 2 * R * asin(sqrt(h)),   R = 6371 km atrofida
```

Tezlik samolyot tezligidan (laboratoriyada 900 km/soat) oshsa, ikkalasi bitta odamning jismoniy safari bo'la olmaydi. Lekin **geolokatsiya** IP'ning haqiqiy joyi emas, taxmin. VPN, mobil operator chiqish nuqtasi, cloud proxy odamni boshqa shaharga yoki mamlakatga "ko'chiradi". Shuning uchun bu signal yakuniy hukm emas. Microsoft Entra'da ham shunga o'xshash aniqlashlar bor (atypical travel, impossible travel), hujjat ularda false positive bo'lishini tan oladi.

### Sessiya konteksti va token replay

IdP sessiya identifikatorini yozsa, bitta `sessionId`ning konteksti (IP, qurilma, mamlakat) o'zgarishini kuzatish mumkin. Bundan kuchliroq signal: sessiya **interaktiv kirishsiz** paydo bo'ladi, ya'ni logda parol va MFA bosqichi yo'q, lekin boshqarilmaydigan qurilmadan ishlayapti. Bu tayyor token keltirilganiga mos keladi. Loglarida sessiya ID bo'lmagan tizimda buni ko'rib bo'lmaydi: bu qoidadan oldin telemetriya masalasi.

### Sessiyani bekor qilishning haqiqiy tartibi

Token tizimlarida ko'pincha ikki xil token bor. **Refresh token** uzoq yashaydi va yangi **access token** oladi. Access token qisqa muddatli va resurs uni ko'pincha markaziy serverdan so'ramasdan tekshiradi. Shu sababli:

- parol almashtirish sessiya va refresh tokenlarni o'z-o'zidan bekor qilmasligi mumkin;
- sessiyalarni bekor qilish yangi access token berilishini to'xtatadi, lekin allaqachon berilgani muddati tugaguncha yaroqli qoladi (Microsoft Entra hujjatida access token odatda 1 soat);
- darhol to'xtash uchun resurs bekor qilishni o'zi tekshirishi kerak (continuous access evaluation kabi mexanizm).

### Triage: bitta sessiyadan butun hikoyaga

Signal kelganda tahlilchi birinchi navbatda sessiyaning tarixini tiklaydi, chunki bekor qilishdan keyin ham qoldirilgan narsalar ishlayveradi.

1. **Kirish qanday bo'lgan.** Interaktiv kirish bormi, MFA usuli qanday, qurilma boshqariladimi. Interaktiv bosqichsiz sessiya tayyor token keltirilganiga ishora.
2. **Manba tanishmi.** Shu foydalanuvchining oxirgi haftalardagi manbalari, ASN (avtonom tizim raqami) va qurilmalari bilan solishtiring. Yangi mamlakat va yangi qurilma birga kelsa, yagona IP o'zgarishidan ancha og'irroq.
3. **Sessiya nima qilgan.** Pochta qoidasi, tashqi forward, yangi MFA usuli ro'yxatga olish, OAuth ilovaga ruxsat, ko'p fayl yuklab olish. Bu amallar hujumchining qolish yo'llari.
4. **Kim bilan bog'liq.** O'sha manbadan boshqa akkauntlarga urinish yoki kirish bormi.

Foydalanuvchi bilan bog'lanishda pochtaga tayanmang: agar u buzilgan bo'lsa, savolni hujumchi o'qiydi. Telefon yoki shaxsan so'rang va "siz tasdiqladingizmi" degan savolni ayblovsiz bering. Javob "ha, lekin kerakmas so'rovlarni to'xtatish uchun bosdim" bo'lishi mumkin, bu holat ham buzilish.

### Sessiya muddatini siyosat sifatida o'qish

Sessiya qancha yashashi xavfsizlik va qulaylik o'rtasidagi savdo. Uzun refresh token xodimga qulay, lekin o'g'irlansa hujumchiga ham uzun muddat beradi. Shuning uchun imtiyozli akkauntlar uchun qisqaroq sessiya, boshqarilmaydigan qurilma uchun esa yanada qisqa muddat yoki faqat o'qish huquqi mantiqli. Sessiyani qurilmaga bog'lash (token binding yoki shunga o'xshash mexanizm) o'g'irlangan tokenni boshqa mashinada ishlatishni qiyinlashtiradi, lekin u har bir mahsulot va brauzerda mavjud emas: o'z muhitingizda qaysi mijozlar qo'llashini tekshiring va qolganlari uchun bekor qilish va monitoringga tayaning.

Bundan SOC uchun aniq savol chiqadi: "hozir bitta akkauntning hamma sessiyasini bekor qilsak, nimalar va qancha vaqtdan keyin to'xtaydi". Javobni bilmasangiz, hodisa paytida uni taxmin qilasiz. Sinovni yilda bir necha marta o'tkazing va natijani 89-darsdagi akkaunt playbook'iga qo'shing.

```mermaid
sequenceDiagram
  participant U as Foydalanuvchi
  participant I as "IdP"
  participant R as "Resurs (pochta)"
  U->>I: parol + MFA
  I->>U: refresh va access token
  U->>R: access token
  Note over U,R: "Token o'g'irlansa, MFA qayta so'ralmaydi"
  U->>I: refresh bilan yangi access
```

## Misol: push, safar va begona sessiya

> **Ta'lim maqsadida.** Push fatigue va sessiya o'g'irlash bu yerda sintetik IdP logi sifatida berilgan; ruxsatsiz kirish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Joylashuv va qurilma shaxsga doir ma'lumot, faqat vakolat doirasida o'qing. Batafsil: 2-dars.

```soc run
const day = soc.day({ scenarios: ["mfa-fatigue", "bec"] });
const hm = (t: number) => soc.time.local(t).slice(5, 16);
for (const p of soc.identity.pushFatigue(day.events)) console.log(`push: ${p.user}, ${p.denials} rad javobi ${hm(p.start)} dan, manba ${p.sources.join(",")}; keyin tasdiq: ${p.approved ? hm(p.approved.t) : "yo'q"}`);
for (const x of soc.identity.impossibleTravel(day.events)) console.log(`safar: ${x.user} ${x.from} -> ${x.to}: ${x.km} km, ${x.hours.toFixed(1)} soat, ${x.kmh} km/soat, izoh: ${x.excused ?? "yo'q"}`);
for (const r of soc.identity.tokenReplay(day.events)) console.log(`sessiya ${r.sessionId}: ${r.user}, ${r.reasons.join(", ")}`);
const q = soc.day().events;
console.log("oddiy kunda:", soc.identity.pushFatigue(q).length, soc.identity.impossibleTravel(q).length, soc.identity.tokenReplay(q).length);
```

```text
push: n.yusupova, 14 rad javobi 03-03 23:00 dan, manba 203.0.113.140; keyin tasdiq: 03-03 23:14
safar: n.yusupova Toshkent (198.51.100.2) -> San-Paulu (203.0.113.140): 13830 km, 14.6 soat, 950 km/soat, izoh: yo'q
safar: b.aliyev Toshkent (198.51.100.2) -> Singapur (203.0.113.200): 5631 km, 2.3 soat, 2447 km/soat, izoh: yo'q
sessiya s-c3d4: b.aliyev, interaktiv kirishsiz sessiya
oddiy kunda: 0 0 0
```

`n.yusupova` holati push seriyasi va safar bilan ko'rindi, `b.aliyev` holati esa parol urinishisiz: safar tezligi va tayyor token sessiyasi. Ikkinchi akkauntda na login hujumi, na MFA rad javobi bor, shuning uchun faqat shu ikki signal uni ushlaydi. Tayyor token bilan kirgan sessiya pochta qoidasini yaratgan (68-darsda batafsil).

### Chegara va izoh qanday o'zgartiradi

```soc run
const at = (hm: string) => soc.time.parse(`2026-03-03T${hm}:00Z`);
const sign = (hm: string, user: string, ip: string) => ({ d: soc.make.idp(at(hm), user, ip, "pochta", "success") });
const log = soc.dataset([
  sign("04:00", "j.nazarov", "198.51.100.2"), sign("04:20", "j.nazarov", "198.51.100.200"), // ofis, keyin VPN chiqishi
  sign("05:00", "k.umarova", "198.51.100.2"), sign("05:40", "k.umarova", "198.51.100.130"), // Toshkent, keyin Samarqand
  sign("06:00", "g.saidova", "198.51.100.70"), sign("06:30", "g.saidova", "203.0.113.11"), // mobil, keyin hosting
]);
for (const x of soc.identity.impossibleTravel(log.events)) console.log(`${x.user}: ${x.km} km, ${x.kmh} km/soat, izoh: ${x.excused}`);
console.log("Toshkent-Samarqand:", Math.round(soc.identity.haversine(soc.geo("198.51.100.2")!, soc.geo("198.51.100.130")!)), "km");
const day = soc.day({ scenarios: ["mfa-fatigue"] });
for (const maxKmh of [900, 1000]) console.log(`maxKmh=${maxKmh}:`, soc.identity.impossibleTravel(day.events, { maxKmh }).length, "topilma");
```

```text
j.nazarov: 662 km, 1985 km/soat, izoh: VPN
g.saidova: 4876 km, 9753 km/soat, izoh: mobil operator
Toshkent-Samarqand: 269 km
maxKmh=900: 1 topilma
maxKmh=1000: 0 topilma
```

Uch xulosa chiqadi. Birinchisi: `j.nazarov` VPN sababli chiqdi, odatiy false positive. Ikkinchisi: `g.saidova` "mobil operator" izohi bilan chiqdi, lekin ikkinchi manzil Amsterdamdagi hosting; izoh birinchi manzilga tegishli bo'lgani uchun xavfli holatni ham "kechirilgan" deb ko'rsatdi. Izohni o'chirib tashlash sababi emas, tekshirish sababi deb o'qing. Uchinchisi: chegarani 900 dan 1000 ga ko'tarsangiz, 950 km/soatli haqiqiy holat yo'qoladi. Chegaraning o'zi ko'r nuqta yaratadi, shuning uchun yagona signal bilan cheklanmang.

### Bekor qilish vaqti

```soc run
const issued = 0, reset = 600, revoke = 900; // soniya
const h = (s: number) => `${(s / 3600).toFixed(2)} soat`;
const cases: [string, object][] = [
  ["faqat parol almashtirildi", { passwordReset: reset }],
  ["sessiyalar bekor qilindi", { revokeSessions: revoke }],
  ["bekor + resurs o'zi tekshiradi", { revokeSessions: revoke, continuousCheck: true }],
];
for (const [name, o] of cases) {
  const r = soc.identity.sessionAfter({ issued, ...o });
  console.log(`${name.padEnd(30)} refresh: ${h(r.refreshUntil).padEnd(13)} access: ${h(r.accessUntil)}`);
}
```

```text
faqat parol almashtirildi      refresh: 2160.00 soat  access: 2161.00 soat
sessiyalar bekor qilindi       refresh: 0.25 soat     access: 1.25 soat
bekor + resurs o'zi tekshiradi refresh: 0.25 soat     access: 0.25 soat
```

Bu umumiy OAuth modeli: refresh token 90 kun, access token 1 soat deb olingan. Aniq mahsulotning xatti-harakati boshqacha bo'lishi mumkin, masalan parol almashtirish ba'zi tizimlarda refresh tokenni bekor qiladi. Shuning uchun o'z IdP'ingizda bu uch qatorni sinov akkaunti bilan o'lchang va playbook'ga natijani yozing.

### Mashq: push seriyasini baholash

```soc run
type M = { t: number; src: string; mfa: string };

function pushVerdict(events: M[], window = 600, min = 5): "buzilish" | "urinish" | "shovqin" {
  // TODO: seriyani toping, keyin tasdiq manbasini tekshiring
  const denied = events.filter((e) => e.mfa !== "push-approved");
  return denied.length >= min ? "buzilish" : "shovqin";
}

const ev = soc.day({ scenarios: ["mfa-fatigue"] }).of("idp").filter((e) => e.user === "n.yusupova" && String(e.data.mfa).startsWith("push"));
console.log(pushVerdict(ev.map((e) => ({ t: e.t, src: e.src!, mfa: String(e.data.mfa) }))));
```

```soc test
const m = (t: number, src: string, mfa: string) => ({ t, src, mfa });
const deny = (n: number, src = "203.0.113.140", step = 60) => Array.from({ length: n }, (_, i) => m(i * step, src, "push-denied"));
check("ssenariy buzilish", () => pushVerdict(soc.day({ scenarios: ["mfa-fatigue"] }).of("idp").filter((e) => e.user === "n.yusupova" && String(e.data.mfa).startsWith("push")).map((e) => ({ t: e.t, src: e.src!, mfa: String(e.data.mfa) }))) === "buzilish");
check("rad seriyasi, tasdiq yo'q", () => pushVerdict(deny(8)) === "urinish");
check("boshqa manbadan o'z kirishi buzilish emas", () => pushVerdict([...deny(8), m(600, "198.51.100.2", "push-approved")]) === "urinish");
check("ikki rad javobi shovqin", () => pushVerdict([...deny(2), m(200, "203.0.113.140", "push-approved")]) === "shovqin");
check("kun bo'ylab sochilgan rad javoblar seriya emas", () => pushVerdict(deny(6, "203.0.113.140", 3600)) === "shovqin");
check("javobsiz so'rovlar ham sanaladi", () => pushVerdict(Array.from({ length: 6 }, (_, i) => m(i * 30, "203.0.113.9", "push-timeout"))) === "urinish");
```

## Qachon qo'llamaslik kerak

**Impossible travel bo'yicha avtomatik bloklash.** VPN va mobil tarmoqlar haqiqiy xodimlarni muntazam shu qoidaga tushiradi. Avtomatik blok ishni to'xtatadi va SOC'ga ishonchni yo'qotadi. Avtomatik javob faqat bir nechta signal to'qnashganda va oson qaytariladigan shaklda (qo'shimcha tasdiq so'rash).

**VPN'ni butunlay istisno qilish.** Hujumchi ham VPN va hosting ishlatadi. Kompaniya VPN'i aniq manzil ro'yxati bilan ajratiladi, "har qanday VPN" emas.

**MFA bor, demak xavfsiz degan xulosa.** Sessiya o'g'irlanganda MFA hech narsa so'ramaydi.

**Xodimni ayblash.** Tasdiqlash bosgan xodim bosim ostida edi. Asosiy chora jarayon: raqam moslashtirish, so'rovlar chastotasini cheklash, "bu men emas" tugmasi va uni hisobot qilish yo'li.

**Kuzatuvni joylashuv tarixiga aylantirish.** Xodim qayerda bo'lishini kuzatish xavfsizlik maqsadidan oshib ketishi oson; faqat kirish hodisalari va cheklangan saqlash muddati.

## Amalda nima qilish kerak

1. IdP logida yig'ing: kirish natijasi, MFA usuli va natijasi, qurilma holati, sessiya identifikatori, manba IP. Sessiya ID yo'q bo'lsa, replay'ni ko'rmaysiz.
2. Qoidalar: push seriyasi; seriyadan keyin tasdiq; safar tezligi (yuqori daraja faqat boshqarilmaydigan qurilma bilan birga); interaktiv kirishsiz sessiya; yangi qoida yoki forward begona sessiyadan.
3. Javob tartibi: akkauntni vaqtincha to'xtating yoki sessiyalarni bekor qiling, keyin parolni va MFA usulini almashtiring, keyin hujumchi qoldirgan narsalarni (pochta qoidasi, yangi MFA qurilmasi, OAuth ilova ruxsati) tekshiring va olib tashlang.
4. Access token muddati tugashini kutish kerak bo'lsa, shu oraliqda resurs loglarini kuzating.
5. Imtiyozli va moliya akkauntlarini birinchi navbatda FIDO2 kalitlariga o'tkazing.

O'lchov: phishing'ga chidamli MFA bilan qoplangan akkauntlar ulushi, push seriyasidan containment'gacha vaqt, bekor qilingandan keyin ham ishlagan sessiya holatlari soni.

## Xulosa

- MFA'dan keyin ikki zaif joy qoladi: tasdiqlashni majburlash va berilgan sessiyani o'g'irlash.
- Push seriyasi parol allaqachon buzilganini bildiradi; seriyadan keyingi tasdiq eng yuqori signal.
- Impossible travel haversine va tezlik hisobiga tayanadi; VPN va mobil tarmoq shovqini bor, izoh hukm emas.
- Parol almashtirish sessiyani o'ldirishi shart emas: bekor qilish alohida qadam, access token esa muddatigacha yaroqli bo'lishi mumkin.
- Eng barqaror yechim phishing'ga chidamli MFA va bekor qilishni sinovdan o'tkazilgan playbook. Keyingi dars pochtaning kimdan ekanini tekshiruvchi SPF, DKIM va DMARC'ga o'tadi.
