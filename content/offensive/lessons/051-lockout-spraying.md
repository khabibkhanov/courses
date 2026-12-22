---
n: 51
slug: lockout-spraying
title: "Lockout, rate limit va spraying'ni aniqlash"
summary: "Online parol urinishlariga qarshi ikki boshqaruv: account lockout va rate limit. Nega lockout bitta akkauntga brute force'ni to'xtatadi, lekin password spraying'ni ko'rmaydi va o'zi xizmatni to'xtatish vositasiga aylanishi mumkin. AD hodisalari 4625, 4771, 4776 va 4740, web'da 401 va 429 to'lqini. Laboratoriyada spraying va stuffing qoldirgan iz, aniqlash qoidasi va uning chegarasini tanlash."
duration: 55
sources:
  - id: ms-account-lockout
    note: "Uch sozlama: lockout threshold (0-999), lockout duration, reset counter after; threshold bo'lganda hisoblarni ataylab bloklab xizmatni to'xtatish xavfi"
  - id: ms-event-4625
    note: "Muvaffaqiyatsiz logon; urinish qilingan kompyuterda yoziladi; Status va Sub Status kodlari 0xC000006A, 0xC0000064, 0xC0000234"
  - id: ms-event-4771
    note: "Kerberos pre-authentication xatosi, faqat domain controller'da; 0x18 noto'g'ri parol, 0x12 akkaunt bekor qilingan yoki bloklangan"
  - id: attack-t1110-003
    note: "Password spraying: bitta yoki bir nechta keng tarqalgan parol ko'p akkauntga, lockout'ni chetlash maqsadida"
quiz:
  - q: "Domenda lockout threshold 5. SOC bir manbadan 10 daqiqada 40 ta turli akkauntga bittadan xato urinish ko'rdi, birorta 4740 yo'q. To'g'ri xulosa qaysi?"
    options:
      - "Hujum bo'lmagan: lockout ishga tushmagani urinishlar xavfsizligini bildiradi"
      - "Spraying belgisi: manba bo'yicha nechta turli akkaunt sinalganini kuzatish kerak"
      - "Lockout sozlamasi buzilgan: 40 ta xatodan keyin akkauntlar bloklanishi kerak"
      - "Bu brute force: bitta manbadan qisqa vaqtda ko'p urinish kelgani shuni bildiradi"
    answer: 1
    explain: "Lockout hisoblagichi har akkaunt uchun alohida yuritiladi, shuning uchun bitta xato hech birini bloklamaydi. 4740 yo'qligi tinchlik belgisi emas. Brute force esa bitta akkauntga ko'p urinishdir."
  - q: "Mijoz \"lockout threshold'ni 2 ga tushiramiz, xavfsizroq bo'ladi\" demoqda. Eng to'g'ri javob qaysi?"
    options:
      - "To'g'ri: threshold qancha past bo'lsa, tizim har jihatdan shuncha xavfsiz"
      - "Lockout butunlay o'chirilsin: spraying'ga ta'siri yo'q, demak u foydasiz"
      - "Juda past qiymat ataylab bloklashga yo'l ochadi, o'lchab tanlang"
      - "Threshold faqat admin akkauntlarga ta'sir qiladi, qolganlarga xavfi yo'q"
    answer: 2
    explain: "Microsoft hujjati lockout'ni ataylab ko'p akkauntni bloklash uchun ishlatish mumkinligini aytadi. Lockout spraying'ga ta'sir qilmaydi, lekin brute force'ni sekinlashtiradi, shuning uchun o'chirish ham, haddan tashqari qattiqlashtirish ham noto'g'ri."
  - q: "DC'da 4771 hodisasi, Status 0x18, ko'p turli akkaunt, bitta IpAddress. Bu nima?"
    options:
      - "Kerberos'da noto'g'ri parol, ko'p akkaunt: bu spraying gipotezasini beradi"
      - "Bloklangan akkauntlarga urinish: 0x18 akkaunt lockout holatini bildiradi"
      - "Mavjud bo'lmagan nomlarni sanash: 0x18 foydalanuvchi topilmaganini bildiradi"
      - "Muvaffaqiyatli logon to'lqini: 4771 hodisasi berilgan TGT'ni qayd etadi"
    answer: 0
    explain: "4771 da 0x18 KDC_ERR_PREAUTH_FAILED, ya'ni noto'g'ri parol. Bloklangan yoki bekor qilingan akkaunt 0x12, mavjud bo'lmagan nom 4768 da 0x6, muvaffaqiyat esa boshqa hodisalarda ko'rinadi."
  - q: "Spraying sinovi paytida laboratoriyada bitta akkaunt bloklandi. Real engagement'da nima qilasiz?"
    options:
      - "Bloklanmagan akkauntlarda o'sha tezlikda sinovni davom ettirasiz"
      - "Hisoblagich tiklanguncha kutib, o'sha parol bilan qayta urinasiz"
      - "Hisobotga yozmaysiz, chunki spraying'da bloklanish kutilgan holat"
      - "To'xtab, RoE'dagi aloqa nuqtasiga xabar berasiz va sababini topasiz"
    answer: 3
    explain: "Bloklanish mijoz ishiga zarar. To'xtash, xabar berish va sababini aniqlash kerak: masalan, oldingi xato urinishlar hisoblagichni to'ldirgan bo'lishi mumkin."
  - q: "Portal login'ida lockout yo'q, rate limit ham yo'q. Qaysi tavsiya eng to'liq?"
    options:
      - "Akkaunt va manba bo'yicha cheklov, kechikish, blocklist, MFA va alert"
      - "Login formasiga CAPTCHA qo'yish: u avtomatlashtirilgan urinishlarni to'liq yopadi"
      - "IP bo'yicha qattiq blok qo'yish: bir manba bloklansa, parol hujumi to'xtaydi"
      - "Minimal parol uzunligini oshirish: uzun parolni sizgan juftlik ham topa olmaydi"
    answer: 0
    explain: "Bir qatlam yetmaydi: IP bloki ko'p manbadan kelgan urinishni o'tkazib yuboradi, CAPTCHA aylanib o'tilishi mumkin, uzun parol esa boshqa joydan sizgan juftlikni to'xtatmaydi."
  - q: "Spraying qoidasi 10 daqiqada 5 ta turli akkaunt talab qiladi, stuffing 4 ta akkauntda xato berdi va 2 tasida muvaffaqiyat bo'ldi. Nima o'rganiladi?"
    options:
      - "Qoida yaxshi: chegaradan past hodisalar xavfsiz, o'zgarish kerak emas"
      - "Chegarani 1 ga tushirish kerak: shunda hech bir urinish o'tib ketmaydi"
      - "Chegara o'tkazib yuboradi: trafikka moslang va keyingi muvaffaqiyatni bog'lang"
      - "Muvaffaqiyatli kirishlar aniqlashga kerak emas, xato urinishlar yetarli"
    answer: 2
    explain: "Har qoidaning ko'rmaydigan sohasi bor. Chegara 1 bo'lsa oddiy xatolar alert seli beradi; yechim real bazaviy trafikka qarab sozlash va bog'langan signallar qo'shish."
task:
  title: "Spraying aniqlash qoidasi"
  lang: ts
  prompt: |
    `sprayAlerts(events, windowMin, minUsers)` funksiyasini yozing. `events` - `{ t, src, user, ok }` ro'yxati (`t` daqiqada, vaqt bo'yicha tartiblangan). Har `src` uchun `windowMin` daqiqalik oynada xato bergan **turli** akkauntlar soni `minUsers` ga yetsa, bitta alert qaytaring: `{ src, users, compromised }`. `users` - oyna ichidagi turli xato akkauntlar soni (chegaraga birinchi yetgan paytda), `compromised` - shu `src` dan muvaffaqiyatli kirgan akkauntlar (butun ro'yxat bo'yicha, takrorsiz, alifbo tartibida). Alertsiz manbalar qaytarilmaydi.
  starter: |
    type Ev = { t: number; src: string; user: string; ok: boolean };
    function sprayAlerts(events: Ev[], windowMin: number, minUsers: number) {
      // TODO: manba bo'yicha guruhlang, siljuvchi oynada turli xato akkauntlarni sanang
      return [] as { src: string; users: number; compromised: string[] }[];
    }
    console.log(sprayAlerts([{ t: 0, src: "10.20.99.5", user: "a.karimov", ok: false }], 10, 3).length);
  solution: |
    type Ev = { t: number; src: string; user: string; ok: boolean };
    function sprayAlerts(events: Ev[], windowMin: number, minUsers: number) {
      const out: { src: string; users: number; compromised: string[] }[] = [];
      for (const src of new Set(events.map((e) => e.src))) {
        const mine = events.filter((e) => e.src === src);
        const fails = mine.filter((e) => !e.ok);
        let from = 0;
        for (let i = 0; i < fails.length; i++) {
          while (fails[i].t - fails[from].t > windowMin) from++;
          const users = new Set(fails.slice(from, i + 1).map((e) => e.user)).size;
          if (users >= minUsers) {
            const compromised = [...new Set(mine.filter((e) => e.ok).map((e) => e.user))].sort();
            out.push({ src, users, compromised });
            break;
          }
        }
      }
      return out;
    }
    console.log(sprayAlerts([{ t: 0, src: "10.20.99.5", user: "a.karimov", ok: false }], 10, 3).length);
  solutionNotes: |
    - Kalit manba: spraying'da har akkauntda bitta xato bor, shuning uchun akkaunt bo'yicha sanash uni ko'rmaydi.
    - `Set` bitta akkauntga takroriy xatoni bitta deb sanaydi: aks holda bitta foydalanuvchining adashishi alert beradi.
    - Siljuvchi oyna (`from` indeksi) eski hodisalarni tashlaydi; sobit 10 daqiqalik bo'laklar chegarada hujumni ikkiga bo'lib yuboradi.
    - `compromised` javob tartibini belgilaydi: bu akkauntlar parolini darhol almashtirish va sessiyalarini bekor qilish kerak.
  checklist:
    - "Akkauntlar bir marta sanaladi (turli akkaunt)"
    - "Oyna siljuvchi, sobit bo'lak emas"
    - "Muvaffaqiyatli kirishlar alohida qaytariladi"
    - "Chegaraga yetmagan manba alert bermaydi"
---
## Muammo

Avtopark MChJ'ning IT bo'limi "bizda lockout bor, parol taxmin qilib bo'lmaydi" deydi: besh marta xato kiritilsa, akkaunt 30 daqiqaga bloklanadi. SOC ham tinch, chunki oxirgi oyda birorta bloklanish bo'lmagan. Pentest esa ikki akkauntning parolini bir necha soniyada topdi va birorta akkaunt bloklanmadi.

Sabab: lockout har akkauntni alohida sanaydi. Kimdir bitta mavsumiy parolni hamma akkauntga bir martadan sinasa, hech bir hisoblagich beshga yetmaydi. Bu usul **password spraying** deyiladi (47-darsda toifalar ko'rilgan). Teskari tomoni ham bor: lockout'ni yaxshi bilgan odam hamma akkauntni ataylab bloklab, kompaniyaning ishini to'xtatishi mumkin.

Baholovchining savoli shuning uchun "lockout yoqilganmi" emas, balki to'rttasi: qaysi urinish to'xtatiladi, qaysi biri o'tadi, boshqaruvning o'zi qanday zarar keltiradi va SOC nimani ko'radi.

## Asosiy g'oya

Online urinishlarga qarshi uch qatlam bor va ular turli savolga javob beradi.

| Qatlam | Hisoblash kaliti | To'xtatadi | O'tkazib yuboradi |
|---|---|---|---|
| Account lockout | akkaunt | bitta akkauntga brute force | spraying, stuffing |
| Rate limit | manba, akkaunt yoki ikkalasi | tez urinish to'lqini | ko'p manbaga yoyilgan urinish |
| Aniqlash (detection) | manbadan turli akkauntlar, akkauntga xatolar, muvaffaqiyat | hech narsani to'xtatmaydi, lekin xabar beradi | chegaradan past yoki oynadan uzun naqsh |

**Account lockout** Windows'da uchta sozlamadan iborat: `Account lockout threshold` (necha xatodan keyin bloklanadi, 0 dan 999 gacha, 0 hech qachon bloklamaydi), `Account lockout duration` (qancha vaqt bloklangan turadi) va `Reset account lockout counter after` (xato hisoblagichi qachon nolga qaytadi). Uchinchi sozlama spraying uchun hal qiluvchi: hisoblagich qanchalik tez nollansa, shuncha ko'p urinish bloklanishsiz o'tadi.

**Rate limit** ma'lum vaqtda ko'pi bilan N urinishga ruxsat beradi va ortig'iga `429` javobi qaytaradi. NIST SP 800-63B-4 3.2.2 bo'limida bitta akkauntga ketma-ket xato urinishlar 100 tadan oshmasligi talab qilinadi, undan past chegara ham qo'yish mumkin. O'sha bo'limda lockout'ni hujumchi qo'lida qurolga aylantirmaslik uchun qo'shimcha usullar sanaladi: bot tekshiruvi, urinishlar ko'paygan sari ortib boruvchi kutish va IP, joylashuv, vaqt naqshi kabi belgilarga tayangan xavfga qarab qaror qilish.

**Aniqlash** hech narsani to'xtatmaydi, lekin boshqa ikki qatlam o'tkazib yuborgan narsani ko'rsatadi. MITRE ATT&CK spraying'ni `T1110.003` deb ajratadi va uni bitta yoki bir nechta keng tarqalgan parolni ko'p akkauntga qo'llash, lockout'ni chetlash maqsadi sifatida ta'riflaydi. Sizgan login-parol juftliklarini sinash esa **credential stuffing** (`T1110.004`).

### Lockout nega o'zi zarar

Microsoft hujjati ochiq aytadi: threshold qo'yilgan domenda kimdir barcha akkauntlarga ataylab xato parol yuborib, hammasini bloklashi mumkin. Bu dispetcherlik 24 soat ishlaydigan Avtopark uchun jiddiy: tungi smena tizimga kira olmasa, mashinalar kuzatilmay qoladi. Shuning uchun threshold juda past ham (foydalanuvchi adashishi va ataylab bloklash), juda yuqori ham (brute force'ga keng joy) bo'lmasligi kerak. Tanlov bitta raqam emas: MFA, rate limit va aniqlash bilan birga o'ylanadi.

## Chuqurroq: AD va web hodisalari

Domen akkauntiga xato urinish qaysi protokoldan kelganiga qarab turli hodisalar qoldiradi.

| Event ID | Qayerda yoziladi | Nimani bildiradi | Foydali maydonlar |
|---|---|---|---|
| `4625` | urinish qilingan kompyuter (DC, server, ish stansiyasi) | logon muvaffaqiyatsiz | `TargetUserName`, `IpAddress`, `Status`, `SubStatus` |
| `4771` | faqat domain controller | Kerberos pre-authentication xatosi | `TargetUserName`, `IpAddress`, `Status` |
| `4776` | akkaunt uchun vakolatli kompyuter (domen akkaunti uchun DC) | NTLM credential tekshiruvi | `TargetUserName`, `Workstation`, `Status` |
| `4740` | DC (domen akkaunti) | akkaunt bloklandi | `TargetUserName`, `Caller Computer Name` |

`4625` va `4776` dagi `SubStatus` yoki `Status` kodlari sababni ajratadi: `0xC000006A` noto'g'ri parol, `0xC0000064` mavjud bo'lmagan nom, `0xC0000234` bloklangan akkaunt. Ko'p `0xC0000064` ketma-ket kelsa, bu nomlarni sanash (user enumeration) belgisi bo'lishi mumkin. Kerberos'da `4771` `Status` qiymati `0x18` noto'g'ri parol, `0x12` bloklangan yoki bekor qilingan akkaunt; mavjud bo'lmagan nom esa `4768` hodisasida `0x6` bilan ko'rinadi.

Muhim nozik joy: `4625` urinish qilingan mashinada yoziladi, DC'da emas. Faqat DC logini yig'sangiz, fayl serveriga qilingan NTLM urinishida `4776` ko'rinadi, `4625` esa serverda qoladi. Shuning uchun log yig'ish rejasida serverlar ham bo'lishi kerak. Bundan tashqari, `4771` pre-authentication o'chirilgan akkaunt uchun yozilmaydi (Kerberos pre-authentication 56-darsda).

Web xizmatlarda hodisa ID'si yo'q: `401` va `429` javoblari, manba IP, akkaunt nomi, `User-Agent`, vaqt. Logda parol hech qachon yozilmasligi kerak (AppSec kursining 55-darsida himoya tomoni batafsil).

Aniqlash qoidasini har DC'ning logini bir joyga yig'ib, keyin sanashga quring, bitta DC ko'rgan qismni emas.

## Misol: spraying, telemetriya va boshqaruv

> **Ta'lim maqsadida.** Parol spraying va stuffing urinishlari faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda buni egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz urinish 278-2 (Kompyuter axborotidan ruxsatsiz foydalanish), bloklab ishni to'xtatish 278-5 (Kompyuter sabotaji) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Avval lockout nimani ushlashini ko'ramiz. `pt.password.lockout` faqat hisoblagich modeli: u hech qayerga so'rov yubormaydi. `t` daqiqalarda, `ok` parol to'g'riligi.

```pt run
const rule = { threshold: 5, windowMin: 30, durationMin: 30 };
const brute = Array.from({ length: 7 }, (_, i) => ({ t: i }));
console.log("brute:", pt.password.lockout(brute, rule).map((x) => x.result).join(", "));
const victim = [0, 1, 2, 3, 4].map((t) => ({ t })).concat([{ t: 10, ok: true }]);
console.log("egasi 10-daqiqada:", pt.password.lockout(victim, rule)[5].result);
console.log("spraying, akkauntga 1 xato:", pt.password.lockout([{ t: 0 }], rule)[0].result);
```

```text
brute: bad-password, bad-password, bad-password, bad-password, locks, locked, locked
egasi 10-daqiqada: locked
spraying, akkauntga 1 xato: bad-password
```

Birinchi qator: beshinchi xato bloklaydi (`locks`), keyingilari `locked`. Ikkinchi qator lockout narxini ko'rsatadi: parolni biladigan haqiqiy egasi ham kira olmaydi. Uchinchi qator esa spraying uchun lockout umuman sezmasligini ko'rsatadi.

Endi mijoz ruxsat bergan sinov: domen akkauntlariga bitta mavsumiy parol. Laboratoriya birinchi bloklanishda o'zi to'xtaydi.

```pt run
const lab = pt.lab();
const users = lab.auth.users("ad");
const r = lab.auth.spray(users, "Bahor2026");
console.log(`urinish: ${r.attempts}, to'g'ri: ${r.passwordValid.join(", ")}, bloklangan: ${r.lockedOut.length}`);
const ev = lab.eng.events({ source: "dc" });
const count: Record<string, number> = {};
for (const e of ev) count[String(e.data.eventId)] = (count[String(e.data.eventId)] ?? 0) + 1;
console.log("Event ID soni:", JSON.stringify(count));
pt.table(lab.auth.detect());
```

```text
urinish: 9, to'g'ri: n.yusupova, b.aliyev, bloklangan: 0
Event ID soni: {"4624":2,"4625":7,"4776":7}
 rule              | key           | count | users | time             | attack
-------------------+---------------+-------+-------+------------------+-----------
 password spraying | ad 10.20.99.5 | 5     | 5     | 2026-03-02 09:00 | T1110.003
```

To'qqiz urinishda ikki akkaunt ochildi va bloklanish yo'q. Himoyachi tomonida esa iz to'liq: har xato NTLM urinishi `4776` va `4625` juftligini, har muvaffaqiyat `4624` ni yozdi. `lab.auth.detect()` bir manbadan 10 daqiqada kamida 5 turli akkauntda xato bo'lsa alert beradi. Ya'ni ma'lumot bor edi, faqat uni akkaunt bo'yicha emas, manba bo'yicha o'qiydigan qoida kerak edi. Modeldagi soddalashtirish: real DC'da bu hodisalar qatorida boshqa hodisalar ham ko'p bo'ladi va sanash SIEM'da bajariladi.

Endi portal. Unda lockout ham, rate limit ham yo'q. Mijoz sizga "boshqa xizmatdan sizgan" o'quv juftliklarini berdi.

```pt run
const lab = pt.lab();
const before = lab.auth.stuffing(lab.auth.breachSample());
console.log(`cheklovsiz: urinish ${before.attempts}, kirildi ${before.successes.length}, 429: ${before.rateLimited}`);
console.log("alert (chegara 5):", lab.auth.detect().length, "| alert (chegara 4):", lab.auth.detect({ minUsers: 4 }).length);

const after = pt.lab();
after.auth.setPolicy("portal", { perMinute: 3 });
const r = after.auth.stuffing(after.auth.breachSample());
console.log(`daqiqada 3: kirildi ${r.successes.length}, 429: ${r.rateLimited}`);
const web = after.eng.events({ source: "web" });
console.log("web status:", web.map((e) => e.data.status).join(" "));
```

```text
cheklovsiz: urinish 6, kirildi 2, 429: 0
alert (chegara 5): 0 | alert (chegara 4): 1
daqiqada 3: kirildi 2, 429: 3
web status: 200 401 200 429 429 429
```

Uch saboq. Birinchisi: chegara 5 bo'lganda stuffing alertsiz o'tdi, chunki 4 ta akkauntda xato bo'ldi, qolgan 2 tasida parol darhol to'g'ri chiqdi. Ikkinchisi: rate limit urinishlarni sekinlashtirdi, lekin birinchi uchtasi ichida to'g'ri juftliklar bo'lsa, ular baribir o'tdi. Rate limit sizgan parolni bekor qilmaydi, buni faqat blocklist, MFA va parolni almashtirish qiladi. Uchinchisi: `429` javobi himoyachi uchun tayyor signal, uni alert'ga ulang.

Ushbu laboratoriyadagi manba manzili ichki (`10.20.99.5`, tester stansiyasi). Real tashqi urinishda manba ko'p va o'zgaruvchan bo'lishi mumkin, shuning uchun faqat IP bo'yicha qoida yetmaydi.

### Aniqlash qoidasining chegarasi

Har qoidaning ko'rmaydigan sohasi bor va buni hisobotda ochiq yozish kerak. Oyna va chegara bilan ishlaydigan qoida chegaradan past yoki oynadan uzunroq naqshni ko'rmaydi. Javob raqamni cheksiz pasaytirish emas, bir nechta signalni birga ishlatish:

- qisqa oynada manbadan turli akkauntlar soni (tez to'lqin);
- uzun oynada (sutka) domen bo'yicha umumiy xato soni bazaviy darajadan yuqoriligi;
- xato to'lqinidan keyin o'sha manbadan muvaffaqiyatli kirish;
- hech kim ishlatmaydigan maxsus sinov akkauntiga (canary) har qanday urinish.

Chegarani real trafikdan oling: ikki hafta davomida oddiy kunlarda bitta manbadan nechta turli akkauntda xato bo'ladi, shuni o'lchang. Ofisdagi proxy yoki VPN ortidagi NAT manzili ko'p foydalanuvchini bitta manbaga yig'adi va soxta alert beradi.

### Mashq: spraying qoidasi

```pt run
type Ev = { t: number; src: string; user: string; ok: boolean };
function sprayAlerts(events: Ev[], windowMin: number, minUsers: number) {
  // TODO: manba bo'yicha guruhlang, siljuvchi oynada turli xato akkauntlarni sanang
  return [] as { src: string; users: number; compromised: string[] }[];
}
console.log(sprayAlerts([{ t: 0, src: "10.20.99.5", user: "a.karimov", ok: false }], 10, 3).length);
```

```pt test
const f = (t: number, user: string, src = "203.0.113.50") => ({ t, src, user, ok: false });
const g = (t: number, user: string, src = "203.0.113.50") => ({ t, src, user, ok: true });
check("uchta turli akkaunt alert beradi", () => {
  const a = sprayAlerts([f(0, "a"), f(1, "b"), f(2, "c")], 10, 3);
  return a.length === 1 && a[0].src === "203.0.113.50" && a[0].users === 3;
});
check("bitta akkauntga takroriy xato spraying emas", () => sprayAlerts([f(0, "a"), f(1, "a"), f(2, "a"), f(3, "a")], 10, 3).length === 0);
check("oynadan tashqaridagi hodisa sanalmaydi", () => sprayAlerts([f(0, "a"), f(20, "b"), f(40, "c")], 10, 3).length === 0 && sprayAlerts([f(0, "a"), f(20, "b"), f(25, "c"), f(28, "d")], 10, 3).length === 1);
check("muvaffaqiyatli akkauntlar qaytadi", () => sprayAlerts([f(0, "a"), g(0, "z"), f(1, "b"), f(2, "c"), g(3, "d")], 10, 3)[0].compromised.join() === "d,z");
check("boshqa manba aralashmaydi", () => sprayAlerts([f(0, "a"), f(1, "b", "10.20.10.7"), f(2, "c")], 10, 3).length === 0);
check("laboratoriya telemetriyasida ham ishlaydi", () => {
  const lab = pt.lab();
  lab.auth.spray(lab.auth.users("ad"), "Bahor2026");
  const evs = lab.eng.events({ source: "dc" })
    .filter((e) => e.data.eventId === 4625 || e.data.eventId === 4624)
    .map((e) => ({ t: e.t, src: String(e.data.IpAddress), user: String(e.data.TargetUserName), ok: e.data.eventId === 4624 }));
  const a = sprayAlerts(evs, 10, 5);
  return a.length === 1 && a[0].compromised.join() === "b.aliyev,n.yusupova";
});
```

## Qachon qo'llamaslik kerak

**RoE'da login urinishlari yozilmagan bo'lsa.** Spraying ham, stuffing ham faol amal va tizimga kirishga urinishdir. Ruxsatda akkauntlar ro'yxati, parollar soni, vaqt oynasi, to'xtash sharti va aloqa nuqtasi aniq bo'lsin.

**Lockout siyosatini bilmasdan.** Avval threshold, duration va reset qiymatlarini mijozdan oling. Aks holda bitta urinish seriyasi yuzlab xodimni bloklaydi. Foydalanuvchining o'zi ham oldinroq adashgan bo'lishi mumkin: sizning bitta urinishingiz uning hisoblagichini to'ldiradi.

**Kritik akkauntlarda.** Dispetcherlik, break-glass (favqulodda) va service akkauntlar sinovdan chiqariladi yoki faqat konfiguratsiya auditi qilinadi: ularning bloklanishi ishlab chiqarishni to'xtatadi.

**Uchinchi tomon identity provayderida.** Cloud identity xizmati yoki tashqi SSO sizning mijozingizniki bo'lmasligi mumkin; uning qoidalarini tekshirmay urinish qilmang (3-dars).

**"Lockout bor, demak xavfsiz" degan xulosa.** Bu eng ko'p uchraydigan noto'g'ri tasavvur. Teskarisi ham xato: "lockout yo'q, demak himoya yo'q" - rate limit, MFA va xavfga asoslangan tekshiruv bo'lishi mumkin. Har birini alohida tekshiring.

**Stuffing uchun haqiqiy sizgan bazalar.** Engagement'da ham o'zga sizgan parollarni ishlatmang: bu shaxsiy ma'lumot va ko'pincha egasiz manbadan keladi (8-dars). Sinov mijoz yaratgan test akkauntlari bilan o'tkaziladi.

## Himoyachi nuqtai nazaridan

Aniqlash uchun minimal to'plam:

1. DC va serverlarda Audit Logon, Audit Account Lockout, Audit User Account Management, Kerberos authentication va credential validation audit'lari yoqilgan va markazga yig'ilgan.
2. Qoida: bir manbadan N daqiqada K dan ortiq turli akkauntda `4625`, `4771` (`0x18`) yoki `4776` xatosi.
3. Qoida: `4740` to'lqini: bir necha daqiqada ko'p akkaunt bloklanishi ataylab bloklash yoki noto'g'ri sozlangan skript belgisi.
4. Qoida: xato to'lqinidan keyin o'sha manbadan `4624`.
5. Web'da: manba va akkaunt bo'yicha `401` va `429` tezligi, yangi qurilmadan muvaffaqiyatli kirish.

Alert kelganda tartib: manbani aniqlash va cheklash, muvaffaqiyatli kirgan akkauntlar parolini almashtirish, **aktiv sessiyalar va tokenlarni bekor qilish** (parol almashtirish o'zi sessiyani yopmaydi), ta'sirlangan tizimlarda keyingi harakatlarni tekshirish.

Mustahkamlash: mavsumiy va kompaniya nomli parollarni blocklist bilan taqiqlash (49-dars), barcha tashqi kirishlarga MFA (52-dars), eski autentifikatsiya protokollarini o'chirish (ular ko'pincha MFA'siz), portalga akkaunt va manba bo'yicha cheklov.

Hisobotga: sinov vaqti va manbasi, urinishlar soni, ochilgan akkauntlar nomlari (parolsiz), bloklanishlar soni, qaysi alert ishlagan va qaysisi ishlamagan. "SOC sezmadi" emas, "qoida yo'q edi" deb yozing va qoida taklifini qo'shing. Retest mezoni: o'sha stsenariy takrorlanganda alert keladi.

## Xulosa

- Lockout akkaunt bo'yicha sanaydi: brute force'ni to'xtatadi, spraying va stuffing'ni ko'rmaydi.
- Lockout'ning o'zi xizmatni to'xtatish vositasi bo'lishi mumkin; threshold'ni MFA va rate limit bilan birga tanlang.
- AD'da `4625`, `4771`, `4776` va `4740` turli joyda yoziladi; markaziy yig'ishsiz manba bo'yicha rasm ko'rinmaydi.
- Aniqlash manba bo'yicha turli akkauntlar va xatodan keyingi muvaffaqiyatga tayanadi; chegara real trafik bilan sozlanadi.
- Sinovdan oldin lockout qiymatlari, to'xtash sharti va aloqa nuqtasini kelishing.
