---
n: 62
slug: login-hujumlari
title: "Login hujumlarini aniqlash: brute force, spraying va credential stuffing"
summary: "Parol bilan kirish urinishlarini bitta shaklga keltirib, manba va akkaunt kesimida o'qish: brute force, password spraying va credential stuffing izlari qanday farqlanadi, 4625 va 4771 nimani aytadi, qoida qayerda ko'r va muvaffaqiyatdan keyingi savol."
duration: 55
sources:
  - id: attack-t1110
    note: "Brute Force texnikasi va to'rt sub-technique: Password Guessing, Password Cracking, Password Spraying, Credential Stuffing"
  - id: attack-t1110-003
    note: "Spraying ta'rifi: bir necha parol ko'p akkauntga, lockout'dan qochish; SSO va boshqaruv xizmatlari nishon sifatida"
  - id: cs-credential-stuffing
    note: "Stuffing va spraying farqi, MFA, sizib chiqqan parollarni tekshirish va qo'shimcha himoyalar"
  - id: ms-event-4625
    note: "4625: Status va Sub Status kodlari (0xC000006A, 0xC0000064, 0xC0000234), Logon Type jadvali, hodisa qaysi mashinada yozilishi"
  - id: ms-event-4771
    note: "4771: Kerberos pre-authentication xatosi, Failure Code jadvali (0x18 - noto'g'ri parol) va Client Address maydoni"
quiz:
  - q: "Bitta manba 40 daqiqada 22 ta urinish qilgan: 18 akkaunt, har biriga ko'pi bilan 2 ta. Akkaunt bo'yicha \"5 ta xato - blok\" siyosati yoqilgan. Qaysi xulosa to'g'ri?"
    options:
      - "Xavf yo'q: hech bir akkauntda 5 ta xato yig'ilmagan va hech kim bloklanmagan"
      - "Bu brute force: bitta manbadan qisqa vaqtda 20 dan ortiq xato urinish kelgan"
      - "Spraying shakli: akkaunt hisoblagichi ko'rmaydi, manba va xizmat kesimida sanash kerak"
      - "Bu credential stuffing: ko'p akkauntga oz urinish sizgan juftliklar belgisi"
    answer: 2
    explain: "Har akkauntga 1-2 urinish lockout chegarasidan ataylab past turadi, shuning uchun akkaunt kesimi jim qoladi. Urinish soni yolg'iz brute force'ni bildirmaydi (u bitta akkauntga ko'p urinish). Stuffing'da odatda katalogda yo'q loginlar ko'p bo'ladi, bu yerda hammasi ichki akkaunt."
  - q: "Domen kontrollerida bitta akkaunt uchun ketma-ket 4771 hodisalari, Failure Code 0x18. Bu nimani bildiradi?"
    options:
      - "Parol noto'g'ri: manba mashinani `Client Address` orqali tekshirish kerak"
      - "Akkaunt o'chirilgan, shuning uchun KDC bilet so'rovini rad etyapti"
      - "Parol to'g'ri va TGT berilgan, `0x18` esa xizmat biletiga ruxsat yo'qligini bildiradi"
      - "Mashina va domen kontrolleri soati orasidagi farq chegaradan oshib ketgan"
    answer: 0
    explain: "0x18 (KDC_ERR_PREAUTH_FAILED) Microsoft jadvalida noto'g'ri parol sifatida ko'rsatilgan. O'chirilgan yoki bloklangan akkaunt uchun boshqa kod (0x12, KDC_ERR_CLIENT_REVOKED) keladi, soat farqi uchun ham alohida kod bor."
  - q: "SSH'da 140 ta `Failed password`, keyin o'sha manbadan `Accepted password`, so'ng `sudo`. Guessing qoidasi urinishlar va kirishni topdi, `sudo` satri qoidaga tushmadi. Tahlilchi nima qilishi kerak?"
    options:
      - "Alertni yopish: qoida precision 1.0 ko'rsatdi, `sudo` satri esa hujum hodisasi emas"
      - "Faqat manba IP'ni bloklash: shunda ochiq sessiya ham, undagi keyingi harakat ham to'xtaydi"
      - "`sudo`ni alohida past darajali alert qilib, login alertidan mustaqil navbatga qo'yish"
      - "Kirishdan keyingi amallarni timeline'ga qo'shib, incident ko'tarish"
    answer: 3
    explain: "Login qoidasining ishi hujum boshlanishini ko'rsatish. Zarar kirishdan keyin boshlanadi va uni alohida ko'rib chiqish kerak. IP bloklash kirib bo'lingan sessiya va o'rnatilgan narsalarga ta'sir qilmaydi."
  - q: "Ofis NAT manzilidan ertalab 30 xodimning har biri bitta xato parol kiritdi va keyin kirdi. \"Bir manbadan 10 dan ko'p akkaunt\" qoidasi ishladi. Eng to'g'ri tuzatish qaysi?"
    options:
      - "Qoidani o'chirish: ofis NAT'i ortida bunday shakl har doim yolg'on signal bo'ladi"
      - "Sababni tekshirib, NAT'ni belgilash va muvaffaqiyatsiz qolgan akkauntlar ulushini shartga qo'shish"
      - "NAT manzilini istisnolarga qo'shish: xodimlar tanilgan, undan kelgan urinishlar xavfsiz"
      - "Chegarani 10 dan 100 akkauntga ko'tarish: ertalabki xatolar qoidani boshqa ishga tushirmaydi"
    answer: 1
    explain: "Bu benign true positive yoki false positive bo'lishi mumkin, lekin NAT'ni to'liq istisno qilish ichkaridagi buzilgan mashinadan spraying'ni ko'rinmas qiladi. Shart qo'shish aniqlikni oshiradi va ko'r nuqta ochmaydi."
  - q: "Spraying topildi, shundan 1 akkaunt (MFA talab qilmaydigan VPN) muvaffaqiyatli kirdi. Faqat parolni almashtirish nega yetarli emas?"
    options:
      - "Eski parol tergov dalili bo'lib, uni almashtirish kirish loglaridagi izlarni o'chiradi"
      - "Hujumchi manbasi boshqa akkauntlarga urinishi mumkin, shuning uchun IP bloklansa yetadi"
      - "Sessiya va tokenlar qolishi mumkin, MFA yo'li ochiq, qilingan amallar tekshirilmagan"
      - "Parol almashtirilsa akkaunt bloklanadi va xodim ish kuni davomida tizimga kira olmaydi"
    answer: 2
    explain: "Parol almashtirish o'z-o'zidan mavjud sessiyani to'xtatishi shart emas (65-darsda batafsil). Shuningdek muammoning ildizi MFA'siz kirish yo'li bo'lib, u yopilmasa keyingi parol ham xavf ostida."
  - q: "Laboratoriyada manba bo'yicha qoida har biri bitta urinish qilgan 24 manbani ko'rmadi. To'g'ri javob qaysi?"
    options:
      - "Xizmat bo'yicha rad olgan akkauntlar sonini baseline bilan solishtiruvchi qoida qo'shish"
      - "Manba bo'yicha qoidaning chegarasini 1 akkauntga tushirib, har bir manbani alertga chiqarish"
      - "Akkaunt bo'yicha qoida yetadi: tarqoq urinishda har bir akkauntning hisoblagichi o'zi oshadi"
      - "Har bir muvaffaqiyatsiz urinishga alert ochib, tahlilchiga naqshni qo'lda izlashni topshirish"
    answer: 0
    explain: "Manba kesimi tarqoq urinishni ko'rmaydi, shuning uchun boshqa kesim kerak. Chegarani 1 ga tushirish yoki har urinishga alert berish navbatni shovqinga to'ldiradi."
task:
  title: "Manbani triage qilish: shakl va buzilgan akkauntlar"
  lang: ts
  prompt: |
    Bitta manbadan kelgan urinishlar ro'yxati berilgan: `{ user, src, ok, t, known }`. `triage(attempts)` funksiyasini yozing. U `{ kind, compromised }` qaytaradi:

    - `spraying`: muvaffaqiyatsiz urinishli akkauntlar 10 va undan ko'p, har biriga 3 tadan ko'p emas, katalogda yo'qlari yarmidan ko'p emas;
    - `stuffing`: shu shart, lekin katalogda yo'q akkauntlar yarmidan ko'p;
    - `brute-force`: biror akkauntga 10 va undan ko'p muvaffaqiyatsiz urinish;
    - qolgan holat `shovqin`;
    - `compromised`: `shovqin` bo'lmasa, birinchi muvaffaqiyatsiz urinishdan keyin muvaffaqiyatli kirgan akkauntlar (saralangan, takrorsiz). `brute-force`da faqat 10+ marta urilgan akkauntlar.
  starter: |
    type A = { user: string; src: string; ok: boolean; t: number; known: boolean };

    function triage(attempts: A[]): { kind: string; compromised: string[] } {
      // TODO: akkaunt kesimida hisoblang, keyin muvaffaqiyatni tekshiring
      return { kind: attempts.length > 10 ? "brute-force" : "shovqin", compromised: [] };
    }

    const day = soc.day({ scenarios: ["password-spray"] });
    const one = soc.identity.attempts(day.events).filter((a) => a.src === "203.0.113.11");
    console.log(JSON.stringify(triage(one)));
  solution: |
    type A = { user: string; src: string; ok: boolean; t: number; known: boolean };

    function triage(attempts: A[]): { kind: string; compromised: string[] } {
      const fails = attempts.filter((a) => !a.ok);
      const per = new Map<string, number>();
      for (const a of fails) per.set(a.user, (per.get(a.user) ?? 0) + 1);
      const worst = Math.max(0, ...per.values());
      let kind = "shovqin";
      if (per.size >= 10 && worst <= 3) {
        const unknown = new Set(fails.filter((a) => !a.known).map((a) => a.user)).size;
        kind = unknown * 2 > per.size ? "stuffing" : "spraying";
      } else if (worst >= 10) kind = "brute-force";
      if (kind === "shovqin") return { kind, compromised: [] };
      const first = Math.min(...fails.map((a) => a.t));
      const hit = attempts.filter((a) => a.ok && a.t >= first && (kind !== "brute-force" || (per.get(a.user) ?? 0) >= 10));
      return { kind, compromised: [...new Set(hit.map((a) => a.user))].sort() };
    }

    const day = soc.day({ scenarios: ["password-spray"] });
    const one = soc.identity.attempts(day.events).filter((a) => a.src === "203.0.113.11");
    console.log(JSON.stringify(triage(one)));
  solutionNotes: |
    - Asosiy o'lchov urinishlar soni emas, akkauntlar bo'yicha taqsimot: `per.size` va `worst`.
    - `shovqin` holatida `compromised` bo'sh: aks holda har bir xato kiritib keyin kirgan xodim buzilgan deb chiqadi.
    - Birinchi muvaffaqiyatsiz urinishdan oldingi kirish hisobga olinmaydi, tartib muhim.
    - Chegaralar (10 va 3) o'quv evristikasi; real qiymat muhitning baseline'iga bog'liq.
  checklist:
    - "Kirish urinishlarini manbalardan yig'ib, bitta shaklga keltirdim"
    - "Har manba va har akkaunt kesimida alohida hisobladim"
    - "Har alertda muvaffaqiyatli kirish bo'lganini tekshirdim"
    - "Muvaffaqiyatdan keyingi amallarni va MFA holatini yozib qo'ydim"
    - "Qoidaning ko'r nuqtasini va unga qarshi ikkinchi qoidani belgiladim"
---

## Muammo

Tungi smenada navbatda ikki alert turibdi. Birinchisi: `www` serverida bitta manbadan bir necha yuz `Failed password`. Ikkinchisi: SSO jurnalida o'nlab turli akkauntga bittadan-ikkitadan rad javobi, lekin hech bir akkaunt bloklanmagan. Yangi tahlilchi birinchisini darhol ko'taradi (son katta), ikkinchisini "xodimlar parolni unutgan" deb yopadi. Ko'pincha xavflisi aynan ikkinchisi bo'ladi.

Login hujumlarini aniqlashda savol "nechta xato bo'ldi" emas. To'g'ri savollar uchta: urinishlar qaysi kesimda to'plangan (manba, akkaunt, butun xizmat), qanday shaklda tarqalgan va eng muhimi - ulardan keyin **kirish bo'ldimi**. Agar kirish bo'lmagan bo'lsa, bu to'xtatilishi va kuzatilishi kerak bo'lgan urinish. Kirish bo'lgan bo'lsa, bu akkaunt buzilishi, ya'ni incident.

## Asosiy g'oya

MITRE ATT&CK bunday hujumlarni `T1110` Brute Force ostida yig'adi. Uning to'rt sub-technique'i bor:

| ID | Nomi | Himoyachi ko'radigan shakl |
|---|---|---|
| `T1110.001` | Password Guessing | bitta yoki bir necha akkauntga ko'p turli parol |
| `T1110.002` | Password Cracking | hash ustida oflayn hisoblash: login jurnalida ko'rinmaydi |
| `T1110.003` | Password Spraying | ko'p akkauntga bir necha keng tarqalgan parol |
| `T1110.004` | Credential Stuffing | boshqa xizmatdan sizgan login va parol juftliklari |

Kundalik tilda "brute force" ko'pincha guessing ma'nosida ishlatiladi. Offensive kursining 47-darsida bu toifalar hujum tomonidan ko'rilgan; bu yerda ularning logdagi izi.

Spraying nega alohida? Ko'p tizimda akkaunt bo'yicha blok siyosati bor: ketma-ket bir necha xato - akkaunt qulflanadi. Spraying shu siyosatni aylanib o'tish uchun har akkauntga juda oz urinadi. Shuning uchun faqat akkaunt kesimida hisoblaydigan qoida spraying'ni ko'rmaydi. Uni **manba** kesimida (bitta IP ko'p akkauntga) yoki **xizmat** kesimida (butun SSO bo'yicha muvaffaqiyatsiz akkauntlar soni oshdi) ko'rish kerak.

Credential stuffing'ning farqi: parol taxmin qilinmaydi, boshqa joyda sizgan juftlik sinab ko'riladi. Belgisi sifatida katalogda yo'q loginlar ko'p uchraydi, chunki ro'yxat sizning kompaniyangiz uchun tayyorlanmagan. Lekin bu farq logdan to'liq ko'rinmaydi: parol qiymati yozilmaydi (yozilmasligi ham shart). Shuning uchun "stuffing" yorlig'i ko'pincha ehtimoliy xulosa.

### Uchta kesim va ularning ko'r joyi

| Kesim | Nimani ushlaydi | Nimani o'tkazib yuboradi |
|---|---|---|
| Akkaunt | bitta akkauntga ko'p urinish | spraying, stuffing |
| Manba IP | bitta IP'dan ko'p urinish | ko'p IP'ga tarqatilgan urinish |
| Xizmat | butun ilovada anomal ko'tarilish | juda sekin, uzoq davom etadigan urinish |

Bitta kesim yetarli emas. Amalda uchalasi ham yoziladi va har biri o'z chegarasiga ega.

## Chuqurroq: Windows, Kerberos va SSO maydonlari

### 4625: muvaffaqiyatsiz logon

Windows'da muvaffaqiyatsiz kirish `EventID 4625` bilan yoziladi. U urinish bo'lgan mashinada (domen kontrolleri, member server yoki ish stansiyasi) paydo bo'ladi. Ya'ni domen kontrolleri loglarining o'zi butun manzarani bermaydi: serverlar va ish stansiyalaridan ham yig'ish kerak.

Tahlilda ishlatiladigan maydonlar:

- `TargetUserName` - qaysi akkauntga urinildi;
- `LogonType` - usul: `2` interaktiv, `3` tarmoq, `10` RemoteInteractive (RDP);
- `Status` va `SubStatus` - sabab. Microsoft hujjati `0xC000006A` ni noto'g'ri parol, `0xC0000064` ni mavjud bo'lmagan akkaunt, `0xC0000234` ni bloklangan akkaunt bilan bog'laydi;
- `IpAddress` (hodisa matnida Source Network Address) - qayerdan.

`SubStatus` ayniqsa foydali: ko'p `0xC0000064` akkaunt nomlarini taxmin qilish belgisi bo'lishi mumkin, ko'p `0xC000006A` esa mavjud akkauntlarga parol urinishi.

### 4771: Kerberos pre-authentication xatosi

Domen akkaunti Kerberos orqali kirsa, noto'g'ri parol ko'pincha domen kontrollerida `4771` sifatida ko'rinadi: KDC TGT bera olmaydi. `Failure Code` `0x18` (KDC_ERR_PREAUTH_FAILED) noto'g'ri parol. `Client Address` - so'rov kelgan mashina, `TargetUserName` - akkaunt. Spraying'ni Kerberos tomonida ko'rish uchun `4625` yetmaydi: `4771` ham yig'iladi va bitta manbadan turli akkauntlarga `0x18` sanaladi.

### SSO va boshqa manbalar

Ilova va IdP loglari har xil nomlaydi. Normalizatsiya (23-24 darslar) quyidagi umumiy shaklni beradi: vaqt, akkaunt, manba IP, muvaffaqiyat, kirish yo'li. MFA rad javobi alohida hisoblanadi: u yerda parol allaqachon to'g'ri, bu boshqa hodisa (65-dars).

```mermaid
flowchart TD
  A["Login hodisalari: 4625, 4771, IdP, sshd"] --> B["Yagona shakl: vaqt, akkaunt, manba, natija"]
  B --> C{"Kesim"}
  C --> D["Akkaunt: ko'p parol"]
  C --> E["Manba: ko'p akkaunt"]
  C --> F["Xizmat: umumiy ko'tarilish"]
  D --> G{"Muvaffaqiyat bormi"}
  E --> G
  F --> G
  G -->|yo'q| H["Urinish: to'xtatish va kuzatish"]
  G -->|ha| I["Incident: akkaunt buzilgan"]
```

### Soxta signal qayerdan keladi

Login qoidalarining false positive'lari odatda bir nechta takrorlanadigan sababga ega. Ularni oldindan bilsangiz, triage bir necha daqiqaga qisqaradi:

| Holat | Logdagi ko'rinish | Qanday ajratiladi |
|---|---|---|
| Eski parol saqlangan telefon yoki servis | bitta akkaunt, bitta manba, bir xil oraliqda takrorlanadi | parol almashtirilgan vaqtdan keyin boshlanganmi, manba tanish qurilmami |
| Ofis NAT yoki VPN chiqishi | bitta IP, ko'p akkaunt | xatodan keyin o'sha akkauntlar odatdagidek kirganmi |
| Zaiflik skaneri yoki ruxsatli sinov | ko'p akkaunt yoki ko'p port, ish vaqtida | ruxsat xati, oynasi va manba ro'yxati bormi |
| Internet fon shovqini | katalogda yo'q loginlar, ko'p manba, kam urinish | muvaffaqiyat yo'qligi va xizmat ochiq bo'lishi kerakmi |

Har satrda ham "yopish" qarori dalil bilan yoziladi. Masalan "ruxsatli sinov" degan xulosa faqat ruxsat xatidagi manba va vaqt oynasi mos kelganda qo'yiladi; aks holda bu sinovga o'xshab ko'ringan haqiqiy urinish bo'lishi mumkin.

### Chegarani qayerdan olish

"10 akkaunt" yoki "10 urinish" kabi sonlar boshlang'ich nuqta, standart emas. Tartib: avval bir necha hafta davomida har manba va har akkaunt uchun taqsimotni o'lchang, keyin chegarani odatiy yuqori qiymatdan balandroq qo'ying, so'ng nazoratli sinov bilan qoida haqiqatan ishlashini tekshiring. Chegara o'zgarsa, sababi qoida tarixiga yoziladi (37-dars). Imtiyozli va servis akkauntlar uchun alohida, qattiqroq chegara bo'ladi: servis akkaunt odatda bitta joydan kiradi, shuning uchun unga bitta begona manbadan urinishning o'zi tekshirishga arziydi.

Vaqt oynasi ham qaror. Qisqa oyna tez urinishni ushlaydi, lekin sekin spraying'ni bo'laklarga ajratib yuboradi. Uzun oyna sekin urinishni ko'radi, lekin ko'proq xotira va ko'proq tasodifiy moslik talab qiladi. Ko'p jamoalar ikkalasini parallel yuritadi: qisqa oynali qoida real vaqtda alert beradi, sutkalik hisobot esa sekin naqshlarni hunting uchun chiqaradi.

## Misol: bir kunda ikki xil hujum izi

> **Ta'lim maqsadida.** Parol tanlash va spraying bu yerda sintetik login izi sifatida berilgan; ruxsatsiz urinish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Login loglari shaxsga doir: faqat vakolat doirasida o'qing (O'RQ-547, 10 va 19-moddalar, kurs talqini). Batafsil: 2-dars.

`soc.identity.attempts` turli manbalardagi parol urinishlarini (IdP, Windows `4624/4625`, `sshd`) bitta shaklga keltiradi. Avval shaklni ko'ramiz: har manba nechta urinish qilgan, nechta akkauntga va bittasiga ko'pi bilan nechtadan.

```soc run
const day = soc.day({ scenarios: ["password-spray", "ssh-bruteforce"] });
const fails = soc.identity.attempts(day.events).filter((a) => !a.ok);
const bySrc = new Map<string, typeof fails>();
for (const a of fails) bySrc.set(a.src, [...(bySrc.get(a.src) ?? []), a]);
console.log(`muvaffaqiyatsiz urinish: ${fails.length}, manba: ${bySrc.size}`);
const rows = [...bySrc].map(([src, xs]) => {
  const perUser = new Map<string, number>();
  for (const a of xs) perUser.set(a.user, (perUser.get(a.user) ?? 0) + 1);
  return { src, urinish: xs.length, akkaunt: perUser.size, eng_kop: Math.max(...perUser.values()), yoq: xs.filter((a) => !a.known).length };
}).sort((a, b) => b.urinish - a.urinish);
for (const r of rows.slice(0, 6)) console.log(`${r.src.padEnd(14)} urinish=${r.urinish} akkaunt=${r.akkaunt} bittasiga_kopi=${r.eng_kop} katalogda_yoq=${r.yoq}`);
```

```text
muvaffaqiyatsiz urinish: 262, manba: 44
203.0.113.20   urinish=140 akkaunt=1 bittasiga_kopi=140 katalogda_yoq=0
203.0.113.12   urinish=23 akkaunt=22 bittasiga_kopi=2 katalogda_yoq=0
203.0.113.11   urinish=22 akkaunt=18 bittasiga_kopi=2 katalogda_yoq=0
203.0.113.13   urinish=15 akkaunt=14 bittasiga_kopi=2 katalogda_yoq=0
203.0.113.163  urinish=3 akkaunt=3 bittasiga_kopi=1 katalogda_yoq=3
203.0.113.150  urinish=3 akkaunt=2 bittasiga_kopi=2 katalogda_yoq=3
```

Uch xil shakl darhol ajraladi. `203.0.113.20` - bitta akkauntga 140 urinish. Uchta `203.0.113.11-13` manzili - ko'p akkauntga bittadan-ikkitadan: spraying. Qolgan mayda manbalar katalogda yo'q loginlarga urinyapti, bu internetga ochiq xizmatning doimiy fon shovqini.

Endi tayyor qoida. `soc.identity.guessing` manba bo'yicha to'plam tuzadi, shaklini nomlaydi va to'plam davomida yoki undan keyin o'sha manbadan muvaffaqiyatli kirish bo'lganini bog'laydi.

```soc run
const day = soc.day({ scenarios: ["password-spray", "ssh-bruteforce"] });
const found = soc.identity.guessing(day.events);
for (const g of found) {
  console.log(`${g.kind.padEnd(11)} ${g.key.padEnd(13)} ${g.fails} urinish, ${g.users} akkaunt, ${soc.time.local(g.start).slice(11, 16)}-${soc.time.local(g.end).slice(11, 16)}`);
  for (const s of g.succeeded) console.log(`  MUVAFFAQIYAT: ${s.user} (${s.via}) ${soc.time.local(s.t).slice(11, 19)}`);
}
const flagged = found.flatMap((g) => [...g.events, ...g.succeeded.map((s) => s.id)]);
const s = day.score(flagged);
console.log(`tp=${s.tp} fp=${s.fp} fn=${s.fn} precision=${s.precision} recall=${s.recall}`);
for (const e of day.events) if (day.malicious(e) && !flagged.includes(e.id)) console.log("o'tib ketdi:", e.source, String(e.data.message).trim());
```

```text
brute-force 203.0.113.20  140 urinish, 1 akkaunt, 03:00-03:07
  MUVAFFAQIYAT: deploy (linux) 03:07:26
spraying    203.0.113.13  15 urinish, 14 akkaunt, 05:00-06:10
spraying    203.0.113.11  22 urinish, 18 akkaunt, 05:00-06:12
  MUVAFFAQIYAT: m.ergasheva (idp:vpn) 06:52:08
  MUVAFFAQIYAT: m.ergasheva (idp:pochta) 06:53:38
spraying    203.0.113.12  23 urinish, 22 akkaunt, 05:04-06:11
tp=203 fp=0 fn=1 precision=1 recall=0.995
o'tib ketdi: linux deploy : PWD=/home/deploy ; USER=root ; COMMAND=/usr/bin/id
```

Ikki muhim narsa. Birinchisi: spraying to'xtaganidan 40 daqiqa o'tib `m.ergasheva` kirdi, avval VPN'ga, keyin pochtaga. VPN uchun MFA talab qilinmagani sababli to'g'ri parol yetdi. Ikkinchisi: recall 0.995 yaxshi ko'rinadi, lekin o'tib ketgan yagona hodisa - `sudo` buyrug'i, ya'ni kirishdan keyin nima qilingani. Login qoidasi hujumning boshini topadi, oqibatini emas. Bu yerdagi `tp` va `fn` laboratoriyaning javob kalitidan olinadi; real SOC'da bunday kalit yo'q.

Chegaralar (`minUsers`, `maxPerUser`, `minFails`) o'quv evristikasi. Real muhitda ular baseline bo'yicha sozlanadi.

### Tarqoq urinish: manba kesimi ko'rmaydigan joy

Agar har manbadan bitta urinish bo'lsa, manba bo'yicha qoida jim qoladi. Bu ko'r nuqtani yopish uchun ikkinchi qoida kerak: butun xizmat bo'yicha qisqa oynada nechta mavjud akkaunt rad javobi olganini sanash va oddiy kunlar bilan solishtirish.

```soc run
const start = soc.time.parse("2026-03-03T01:00:00Z");
const staff = soc.users.filter((u) => !u.service).slice(0, 24);
// Sintetik iz: har manbadan bitta akkauntga bitta muvaffaqiyatsiz urinish.
const spread = soc.dataset(staff.map((u, i) => ({ d: soc.make.idp(start + i * 60, u.user, `203.0.113.${100 + i}`, "vpn", "failure", { reason: "bad-password" }) })));
console.log("manba bo'yicha qoida:", soc.identity.guessing(spread.events).length, "ta topilma");

function peakUsers(events: typeof spread.events, window = 1800) {
  const fails = soc.identity.attempts(events).filter((a) => !a.ok && a.via.startsWith("idp") && a.known);
  return Math.max(0, ...fails.map((f) => new Set(fails.filter((a) => a.t >= f.t && a.t < f.t + window).map((a) => a.user)).size));
}
const normal = Math.max(...[1, 2, 3, 4, 5].map((seed) => peakUsers(soc.day({ seed }).events)));
console.log("oddiy 5 kunda, 30 daqiqada eng ko'p akkaunt:", normal);
console.log("tarqoq urinishda:", peakUsers(spread.events));
```

```text
manba bo'yicha qoida: 0 ta topilma
oddiy 5 kunda, 30 daqiqada eng ko'p akkaunt: 2
tarqoq urinishda: 24
```

Oddiy kunda 30 daqiqalik oynada ko'pi bilan ikki akkaunt, sintetik izda 24 ta. Modeldagi shovqin juda toza; real SSO'da fon balandroq va haftaning kuniga bog'liq bo'ladi (masalan parol muddati tugagan ertalab). Shuning uchun chegarani 29-darsdagi usul bilan baseline'dan oling.

### Mashq: manbani triage qilish

Bitta manbadan kelgan urinishlarga qarab shaklini va buzilgan akkauntlarni ayting.

```soc run
type A = { user: string; src: string; ok: boolean; t: number; known: boolean };

function triage(attempts: A[]): { kind: string; compromised: string[] } {
  // TODO: akkaunt kesimida hisoblang, keyin muvaffaqiyatni tekshiring
  return { kind: attempts.length > 10 ? "brute-force" : "shovqin", compromised: [] };
}

const day = soc.day({ scenarios: ["password-spray"] });
const one = soc.identity.attempts(day.events).filter((a) => a.src === "203.0.113.11");
console.log(JSON.stringify(triage(one)));
```

```soc test
const at = (user: string, ok: boolean, t: number, known = true) => ({ user, src: "203.0.113.9", ok, t, known });
const many = (n: number, f: (i: number) => ReturnType<typeof at>) => Array.from({ length: n }, (_, i) => f(i));
const eq = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const src = (id: string, ip: string) => soc.identity.attempts(soc.day({ scenarios: [id] }).events).filter((a) => a.src === ip);
check("spraying manbasi va kirgan akkaunt", () => eq(triage(src("password-spray", "203.0.113.11")), { kind: "spraying", compromised: ["m.ergasheva"] }));
check("bitta akkauntga ko'p urinish brute-force", () => eq(triage(src("ssh-bruteforce", "203.0.113.20")), { kind: "brute-force", compromised: ["deploy"] }));
check("NAT ortidagi xodimlarning bittadan xatosi shovqin", () => eq(triage(many(6, (i) => at(`u${i}`, false, i)).concat(many(6, (i) => at(`u${i}`, true, 100 + i)))), { kind: "shovqin", compromised: [] }));
check("katalogda yo'q ko'p login stuffing", () => triage(many(15, (i) => at(`begona${i}`, false, i, false))).kind === "stuffing");
check("urinishdan oldingi kirish buzilish emas", () => eq(triage([at("u0", true, 0), ...many(12, (i) => at("u0", false, 10 + i))]), { kind: "brute-force", compromised: [] }));
check("brute-force'da begona akkaunt kirishi qo'shilmaydi", () => eq(triage([...many(12, (i) => at("admin", false, i)), at("boshqa", true, 50)]), { kind: "brute-force", compromised: [] }));
```

## Qachon qo'llamaslik kerak

**Har bir xatoga alert.** Internetga ochiq xizmatda muvaffaqiyatsiz urinish doimiy fon. Har biriga alert navbatni o'ldiradi. Urinishlarni saqlang, alertni to'plam va muvaffaqiyatga bering.

**Faqat akkaunt blokiga tayanish.** Qattiq lockout spraying'ni to'xtatmaydi va boshqa tomonga zarar beradi: kimdir ataylab xato parol kiritib xodimlarning akkauntini qulflashi mumkin. Rate limit, MFA va sizib chiqqan parollarni rad etish ko'proq foyda beradi (AppSec kursining 55-darsi).

**Faqat IP bloklash.** Manba o'zgaradi, NAT va mobil tarmoq ortida esa bitta IP'da ko'p begunoh odam bo'ladi. IP blok vaqtinchalik containment, yechim emas.

**Parol qiymatini yozish.** "Qaysi parol sinalayotganini bilsak yaxshi bo'lardi" degan istak xavfli: log parol omboriga aylanadi. Hech qaysi qoida bunga muhtoj emas.

**Xodimni ayblash.** Ko'p xato bilan kirgan xodim parolni unutgan, telefonida eski parol saqlangan yoki qurilma sinxronlanayotgan bo'lishi mumkin. Xulosani dalildan keyin chiqaring.

**Kuzatuvni kengaytirib yuborish.** Login loglari xodim harakatini ko'rsatadi. Kim qachon va qayerdan kirganini faqat xavfsizlik maqsadi va saqlash muddati belgilangan doirada ko'ring (2-dars).

## Amalda nima qilish kerak

Yig'iladigan loglar: IdP kirish jurnali, domen kontrollerlarida `4771`, `4768`, barcha server va ish stansiyalarida `4624/4625`, VPN va SSH loglari. Manba jim qolsa alert bo'lsin (30-dars).

Yoziladigan qoidalar:

1. akkaunt bo'yicha qisqa oynada ko'p muvaffaqiyatsiz urinish;
2. manba bo'yicha ko'p turli akkaunt, har biriga oz urinish;
3. xizmat bo'yicha muvaffaqiyatsiz akkauntlar soni baseline'dan sezilarli yuqori;
4. yuqoridagilardan biridan keyin muvaffaqiyatli kirish - yuqori darajali alert;
5. MFA'siz muvaffaqiyatli kirish (bu konfiguratsiya teshigi ham).

Alert ko'rganda beriladigan savollar: muvaffaqiyat bormi; bo'lsa, o'sha sessiyada nima qilingan (pochta, fayl, `sudo`); MFA nega so'ralmadi; akkaunt imtiyozlimi; manba boshqa akkauntlarda ham uchraydimi.

Kirish tasdiqlansa: sessiyalarni bekor qilish, parolni almashtirish, MFA'ni yoqish, o'sha manbadan boshqa akkauntlarni tekshirish, va hodisani 82-darsdagi jarayonga topshirish. Muvaffaqiyat bo'lmasa ham nishonga olingan akkauntlar ro'yxatini yozib qoldiring: ular keyingi urinishda birinchi bo'lib tekshiriladi.

O'lchov: necha foiz akkaunt MFA bilan himoyalangan, MFA'siz qolgan kirish yo'llari soni, spraying topilgandan containment'gacha vaqt.

## Xulosa

- Login hujumini sondan emas, shakldan o'qing: akkaunt, manba va xizmat kesimlari uch xil hujumni ko'rsatadi.
- Spraying akkaunt blokidan past turadi; stuffing belgisi (katalogda yo'q loginlar) ehtimoliy, chunki parol logga yozilmaydi.
- Windows'da `4625` sabab kodlari va `LogonType`, Kerberos'da `4771` va `0x18` asosiy dalil.
- Eng muhim savol "kirish bo'ldimi"; javob ha bo'lsa, bu incident va kirishdan keyingi amallar tekshiriladi.
- Har qoidaning ko'r joyi bor: tarqoq urinishni manba kesimi emas, xizmat darajasidagi baseline ushlaydi. Keyingi dars Active Directory ichidagi Kerberos va guruh o'zgarishlariga o'tadi.
