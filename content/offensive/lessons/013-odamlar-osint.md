---
n: 13
slug: odamlar-osint
title: "Tashkilot va odamlar: ochiq manbalar va maxfiylik chegarasi"
summary: "Tashkilot va xodimlar haqidagi ochiq ma'lumot razvedkada nima beradi (MITRE ATT&CK T1589, T1591), email formati va pochta himoyasi (SPF, DMARC), shaxsga doir ma'lumotlar to'g'risidagi qonun chegarasi: maqsad, zarur hajm, saqlash va hisobotda yashirish. Laboratoriyada o'ylab topilgan xodimlarning faqat ish ma'lumoti ko'riladi va hisobot uchun umumlashtiriladi."
duration: 45
sources:
  - id: attack-t1589
    note: "T1589 Gather Victim Identity Information: Credentials, Email Addresses, Employee Names"
  - id: attack-t1591
    note: "T1591 Gather Victim Org Information: joylashuv, biznes aloqalar, ish ritmi, rollar"
  - id: lex-pdp
    note: "O'RQ-547: 4-modda (shaxsga doir ma'lumot va ishlov berish ta'riflari), 10 va 19-moddalar (maqsad va zarur hajm), 25-modda (maxsus ma'lumot); matnlar AppSec kursining 96-darsida o'qilgan"
  - id: rfc-7208
    note: "SPF: 8.4 fail va 8.5 softfail natijalari"
  - id: rfc-7489
    note: "DMARC (RFC 7489, 2026-yilda RFC 9989-9991 bilan almashtirilgan): none, quarantine, reject siyosatlari"
  - id: rfc-9989
    note: "DMARC ning joriy hujjati (2026-yil may): RFC 7489 ni almashtiradi"
quiz:
  - q: "Xodimning ismi va ish emaili korporativ saytda e'lon qilingan. Ular shaxsga doir ma'lumot bo'ladimi?"
    options:
      - "Yo'q, hamma ko'ra oladigan ochiq ma'lumot shaxsga doir hisoblanmaydi"
      - "Faqat ularga pasport raqami yoki yashash manzili qo'shilsa hisoblanadi"
      - "Ha, shaxsni aniqlash imkonini bersa; ochiqligi qoidalarni bekor qilmaydi"
      - "Faqat bazaga kiritilsa hisoblanadi, hisobotdagi ro'yxat esa bunga kirmaydi"
    answer: 2
    explain: "O'RQ-547 4-moddasidagi ta'rif identifikatsiya imkoniga tayanadi, ma'lumot sirligiga emas. Yig'ish, saqlash va hisobotga qo'shish ham ishlov berishdir."
  - q: "OSINT paytida xodimning shaxsiy ijtimoiy tarmoq sahifasida oilasi va uy manzili ko'rindi. Nima qilasiz?"
    options:
      - "Yozib olmayman: u maqsadga kerak emas va chegaradan tashqarida"
      - "Hisobotga ilova qilaman: sahifa ochiq bo'lgani uchun bu ma'lumot erkin"
      - "Mijoz xavfni ko'rsin deb, rahbariga alohida dosye tayyorlab beraman"
      - "Skrinshot olib saqlab qo'yaman, chunki keyingi bosqichda kerak bo'lishi mumkin"
    answer: 0
    explain: "Maqsad va zarur hajm talabi 'ochiq turibdi' degan asosni yetarli qilmaydi. Bunday ma'lumot mijozga ham, xodimga ham zarar keltirishi mumkin."
  - q: "`_dmarc` yozuvi `v=DMARC1; p=none`. Qaysi xulosa to'g'ri?"
    options:
      - "Soxta xatlar albatta rad etiladi, chunki DMARC yozuvi mavjud"
      - "Egasi hisobot so'raydi, rad yoki karantin so'ramaydi"
      - "SPF tekshiruvi shu domen uchun butunlay o'chirib qo'yilgan"
      - "Domenning pochta serveri tashqaridan xat qabul qilishni to'xtatgan"
    answer: 1
    explain: "`none` kuzatuv rejimi. Qabul qiluvchi o'z filtrlari bo'yicha baribir bloklashi mumkin, lekin domen siyosati buni talab qilmaydi. SPF alohida yozuv."
  - q: "Email formati `{f}.{last}` ekani aniqlandi. Eng to'g'ri ishlatish?"
    options:
      - "Format to'g'riligini tasdiqlash uchun barcha taxminiy manzillarga test xat yuborish"
      - "Zaif akkauntlarni topish uchun taxmin qilingan manzillar bilan login portalida parol sinash"
      - "Mijoz jamoasi ko'ra olishi uchun manzillar ro'yxatini ochiq repozitoriyga joylashtirish"
      - "Format oshkorligi va phishing xavfini yozish; xat va login urinishi alohida ruxsatsiz yo'q"
    answer: 3
    explain: "Format razvedka xulosasi. Xodimlarga xat va login urinishlari ijtimoiy muhandislik va parol sinovi bo'lib, RoE'da alohida yoziladi."
  - q: "Mijoz xodimlar haqida to'liq 'profil' so'rayapti: hobbi, oila, shaxsiy akkauntlar. Javobingiz?"
    options:
      - "Mijoz buyurtma berib to'layotgani uchun so'ralgan hamma narsani yig'aman"
      - "Faqat rahbarlar uchun to'liq profil yig'aman, chunki xavf ularda katta"
      - "Maqsadni aniqlashtirib, faqat tashkilot darajasidagi xavf bilan cheklanaman"
      - "Profillarni to'liq yig'ib, shifrlab topshiraman, shunda muammo bo'lmaydi"
    answer: 2
    explain: "Shifrlash yig'ishning asosini bermaydi. Maqsad, zarur hajm va huquqiy asos birinchi savol."
task:
  title: "Hisobot uchun shaxsiy ma'lumotni minimallashtirish"
  prompt: |
    `summarize(people)` funksiyasini yozing. Har yozuvda `dept`, `email` (bo'lmasligi mumkin) va `sources` bor. Natija bo'limlar bo'yicha, `dept` alifbo tartibida: `{ dept, people, emails, sample }`. `people` - yozuvlar soni, `emails` - e'lon qilingan manzillar soni, `sample` - shu bo'limdagi birinchi manzilning niqoblangan ko'rinishi (`d***@avtopark.test`), manzil bo'lmasa bo'sh satr. Ism va boshqa maydonlar natijaga tushmasin.
  lang: ts
  starter: |
    type P = { name: string; dept: string; email?: string; sources: string[] };

    function summarize(people: P[]) {
      // TODO: bo'lim bo'yicha umumlashtiring va niqoblang
      return people.map((p) => ({ dept: p.dept, people: 1, emails: p.email ? 1 : 0, sample: p.email ?? "" }));
    }

    const list = pt.lab().osint.people();
    console.log(JSON.stringify(summarize(list)));
  solution: |
    type P = { name: string; dept: string; email?: string; sources: string[] };

    function summarize(people: P[]) {
      const depts = [...new Set(people.map((p) => p.dept))].sort();
      return depts.map((dept) => {
        const group = people.filter((p) => p.dept === dept);
        const emails = group.map((p) => p.email).filter((e): e is string => Boolean(e));
        const first = emails[0];
        return {
          dept,
          people: group.length,
          emails: emails.length,
          sample: first ? `${first[0]}***@${first.split("@")[1]}` : "",
        };
      });
    }

    const list = pt.lab().osint.people();
    console.log(JSON.stringify(summarize(list)));
  solutionNotes: |
    - Natija yangi obyekt sifatida faqat ruxsat etilgan maydonlardan quriladi (allowlist), shuning uchun yangi maydon hisobotga tasodifan sizmaydi.
    - Niqoblash `local` qismning birinchi harfini qoldiradi; bu egasizlantirish emas, chunki kichik tashkilotda bo'lim va harf shaxsni ko'rsatishi mumkin.
    - Manzilsiz yozuv ham `people` sonida qoladi.
  checklist:
    - "Natijada ism yo'q"
    - "To'liq email yo'q"
    - "Manzili yo'q bo'limda sample bo'sh"
    - "Bo'limlar alifbo tartibida"
---

## Muammo

Pentest hisobotining "OSINT" bo'limida ba'zan yigirma betli xodimlar dosyesi bo'ladi: ismlar, lavozimlar, shaxsiy akkauntlar, bolalar maktabi, ta'tildagi fotosuratlar. Muallif buni "qanchalik chuqur qidirganim" deb ko'rsatadi. Mijoz esa endi o'z xodimlari haqida hech qachon bo'lmagan ma'lumot bazasiga ega, hisobot pochta orqali aylanadi va bir kuni sizadi.

Ikkinchi tomoni ham bor: tashkilot haqidagi ochiq ma'lumot chindan xavf manbai. Email formati, IT xodimining ishlatilayotgan texnologiyani yozgan e'loni, dispetcherning ish jadvali - bular phishing va parol hujumlarini osonlashtiradi. Mijoz buni bilishi kerak. Savol nima yig'ish va nimani yig'maslikda.

Bu darsdagi barcha odamlar o'ylab topilgan laboratoriya personajlari. Mashq uchun ham real odam haqida ma'lumot qidirmang.

## Asosiy g'oya

### Razvedkada nima qiziqtiradi

MITRE ATT&CK ikki texnikani ajratadi. `T1589` Gather Victim Identity Information shaxslarga oid: credentials, email manzillar (`T1589.002`), xodim ismlari (`T1589.003`). `T1591` Gather Victim Org Information tashkilotga oid: jismoniy joylashuv, biznes hamkorlar, ish ritmi va rollar (`T1591.004`). Manbalar: kompaniya sayti, vakansiyalar, konferensiya ma'ruzalari, ochiq repozitoriylar, texnik forumlar, matbuot.

Himoyachi uchun savol "kim haqida nima bilamiz" emas, **"hujumchi shu ma'lumot bilan nima qila oladi va biz uni qanday kamaytiramiz"**. Tahlil darajasi shu savolga qarab tashkilot yoki rol bo'ladi:

| Kuzatuv | Xavf | Tavsiya |
|---|---|---|
| Email formati taxmin qilinadi | login ro'yxati va nishonli phishing | phishing-resistant MFA, login monitoringi |
| Vakansiyada aniq mahsulot va versiya | zaiflik tanlash osonlashadi | e'londa umumiy talab |
| Kalit rollar va ism ochiq | rahbar nomidan so'rov (BEC) | to'lovni ikkinchi kanal bilan tasdiqlash |
| Xodim emaili ochiq kod commit'ida | maqsadli spam, hisobni aniqlash | commit uchun maxfiy manzil siyosati |

### Maxfiylik chegarasi: qonun

O'RQ-547 (Shaxsga doir ma'lumotlar to'g'risidagi qonun) 4-moddasiga ko'ra shaxsga doir ma'lumot - muayyan jismoniy shaxsga taalluqli yoki uni identifikatsiya qilish imkonini beradigan axborot. "Ishlov berish" yig'ish, saqlash, foydalanish va uzatishni ham qamraydi. Demak internetda ochiq turgan ism va email'ni yig'ib hisobotga qo'yish ham ishlov berish.

10 va 19-moddalar maqsadga mos, zarur va yetarli hajmni talab qiladi: "keyin kerak bo'lar" asos emas. 25-modda maxsus toifadagi ma'lumotga ishlov berishni istisnolardan tashqari taqiqlaydi. Javobgarlik Ma'muriy kodeksning 46-2-moddasida, ma'muriy jazodan keyin takrorlansa Jinoyat kodeksining 141-2-moddasida belgilangan; shaxsiy yoki oilaviy sirni roziliksiz yig'ish va tarqatish uchun 141-1-modda ham bor. Bu matnlar AppSec kursining 96-darsida lex.uz'dan tekshirilgan; 2 va 8-darslarda engagement nuqtai nazaridan ko'rilgan. Qaysi asos sizning ishingizga qo'llanishini shartnoma tuzishda yurist bilan hal qiling: "mijoz buyurtma bergan" degani xodim roziligi bilan bir xil emas.

### Amaliy qoidalar

1. **Maqsadni oldin yozing.** "Phishing va parol hujumiga ta'sir qiluvchi ochiq ma'lumot" maqsadi nima yig'ilishini belgilaydi.
2. **Ish roli doirasida qoling.** Ish emaili, lavozim, ochiq kasbiy manbalar. Oila, uy manzili, shaxsiy akkaunt, sog'liq, din, siyosiy qarash - yo'q.
3. **Minimal saqlang.** Shifrlangan joyda, muddat bilan; engagement tugagach o'chiring va o'chirilganini qayd eting.
4. **Hisobotda umumlashtiring.** "To'rt xodimning ma'lumoti ochiq manbada, email formati taxmin qilinadi" - ismlar ro'yxatisiz.
5. **Odamlarga tegmang.** Xat, qo'ng'iroq, soxta profil, do'stlik so'rovi - bular ijtimoiy muhandislik (`T1598` Phishing for Information ham shu yerga kiradi) va RoE'da alohida, aniq ruxsat talab qiladi. Kurs phishing vositalarini yasashni o'rgatmaydi.

### Vakansiya va ma'ruzalardan texnologiya

Odamlar bo'yicha manbalarning eng foydali qismi ko'pincha odam haqida emas. "Fastify va PostgreSQL bilgan dasturchi" e'loni, konferensiya slaydidagi arxitektura chizmasi yoki forumdagi "VPN shlyuzimiz yangilanishdan keyin ishlamayapti" savoli stack'ni ochadi. Hisobotga shaxsni emas, faktni yozing: "VPN mahsuloti ochiq forumda nomlangan". Tavsiya ham jarayonga: e'lon va ma'ruzalar nashrdan oldin ko'rib chiqiladi.

Bunday faktlar tasdiqlanmagan hisoblanadi. E'londagi texnologiya rejalashtirilgan, eskirgan yoki boshqa jamoaniki bo'lishi mumkin; aktiv bosqichdagi aniqlash (16-dars) bilan solishtirilmaguncha zaiflik xulosasiga asos bo'lmaydi.

## Chuqurroq: pochta himoyasi

Email formati ma'lum bo'lsa, keyingi savol: kimdir shu domen nomidan xat yubora oladimi? Bu DNS'dagi ikki `TXT` yozuvidan o'qiladi (Networking kursining 67-darsi).

**SPF** (RFC 7208) domen nomidan qaysi serverlar xat yubora olishini e'lon qiladi. Oxiridagi `-all` natijasi `fail`, `~all` natijasi `softfail`. `softfail` uchun standart qabul qiluvchiga faqat shu asosda xatni rad etmaslikni tavsiya qiladi, lekin u xatni ko'proq tekshirishi mumkin. SPF xatning envelope manzilini tekshiradi, foydalanuvchi ko'radigan `From` ni emas.

**DMARC** ko'rinadigan `From` domeni SPF yoki DKIM bilan mos kelishini talab qiladi va muvaffaqiyatsiz xatlar uchun siyosat e'lon qiladi: `none` (kuzatuv), `quarantine`, `reject`. Asl RFC 7489 2026-yil may oyida RFC 9989, 9990 va 9991 bilan almashtirildi; `p=none` ma'nosi - domen egasi hech qanday choralarni so'ramaydi - saqlangan.

`p=none` topilmasining darajasi odatda past: u soxtalashtirishni osonlashtiradi, lekin o'zi buzilish emas. Tavsiya: hisobotlarni yig'ib qonuniy yuboruvchilarni aniqlash, keyin `quarantine` va `reject`. Birdan `reject` qo'yish qonuniy xatlarni ham yo'qotishi mumkin.

DMARC ham o'xshash ko'rinishli (lookalike) domenlardan himoya qilmaydi: ularni domen monitoringi va xodimlarni o'qitish bilan qoplash kerak.

## Chuqurroq: yig'ilgan ma'lumot bilan ishlash

Ma'lumotni yig'ish qarori bilan ish tugamaydi. Har yozuvning umri bor va uni boshidan rejalashtirish kerak.

| Bosqich | Savol | Qaror namunasi |
|---|---|---|
| Yig'ish | Qaysi maqsad uchun? | faqat ish emaili, lavozim, manba turi |
| Saqlash | Kim ko'ra oladi? | shifrlangan engagement papkasi, faqat jamoa |
| Uzatish | Qaysi kanal? | oddiy pochta ilovasi emas, mijoz bilan kelishilgan himoyalangan kanal |
| Uchinchi xizmat | Qayerga yuboryapmiz? | xodim ma'lumoti tashqi onlayn vositaga kelishuvsiz yuklanmaydi |
| O'chirish | Qachon va qanday tasdiqlanadi? | retest yoki qabuldan keyin, yozma qayd bilan |

Uchinchi xizmat bandi ko'p unutiladi: ro'yxatni tahlil uchun tashqi servisga yoki AI yordamchiga joylash ham uzatish hisoblanadi va ma'lumot qayerda saqlanishi masalasini ochadi. Saqlash joyi talablari AppSec kursining 96-darsida ko'rilgan 27-1-modda bilan bog'liq.

Engagement paytida kutilmagan narsa topilishi mumkin: xodim ma'lumotining allaqachon sizib tarqalgani yoki kimningdir nomidan ochilgan soxta profil. Bunday holda ma'lumotni nusxalab to'plamang. Faktni, ko'rilgan joyni va vaqtni qayd eting va RoE'dagi aloqa shaxsiga xabar bering; keyingi qadamni mijoz va uning yuristi hal qiladi.

## Misol: Avtopark tashkilot darajasida

> **Ta'lim maqsadida.** SPF va DMARC yozuvlarini DNS'dan so'rash faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda bunday so'rovlarni faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Ochiq manbalardan ko'rinadigan xodimlar (passiv):

```pt run
const lab = pt.lab();
for (const p of lab.osint.people())
  console.log(`${p.dept.padEnd(11)} ${p.title.padEnd(18)} email: ${p.email ? "e'lon qilingan" : "yo'q"}  manba: ${p.sources.join(", ")}`);
const f = lab.osint.emailFormat();
console.log(f.pattern, "mos:", f.matched, "/", f.samples);
console.log("telemetriya:", lab.eng.telemetry.length);
```

```text
rahbariyat  Bosh direktor      email: e'lon qilingan  manba: korporativ sayt, intervyu
moliya      Moliya direktori   email: yo'q  manba: korporativ sayt
IT          IT administrator   email: e'lon qilingan  manba: ish e'loni (kontakt), texnik forum profili
IT          Backend dasturchi  email: e'lon qilingan  manba: ochiq kod repo, konferensiya ma'ruzasi
{f}.{last}@avtopark.test mos: 3 / 3
telemetriya: 0
```

Blok ataylab ismlarni chiqarmaydi: tahlil uchun rol va manba yetadi. Olti xodimdan ochiq izi borlari to'rttasi ko'rindi. Format `{f}.{last}` uchta shaxsiy manzilning uchalasida tasdiqlandi (`info` kabi rol qutilari hisobga kirmaydi). Uch namuna kichik tanlov, shuning uchun hisobotda "taxmin" deb yoziladi.

Endi pochta siyosati. Bu DNS so'rovi, mijoz logiga tushadi.

```pt run
const lab = pt.lab();
for (const [name, type] of [["avtopark.test", "TXT"], ["_dmarc.avtopark.test", "TXT"]] as const)
  for (const a of lab.dns.resolve(name, type).answers.filter((r) => /v=(spf1|DMARC1)/.test(r.data))) console.log(a.name, "->", a.data);
for (const x of lab.osint.findings()) console.log(x.id, x.severity, "-", x.title);
console.log("dns hodisalari:", lab.eng.events({ source: "dns" }).length);
```

```text
avtopark.test -> v=spf1 ip4:198.51.100.20 include:_spf.statushost.test ~all
_dmarc.avtopark.test -> v=DMARC1; p=none; rua=mailto:dmarc@avtopark.test
OSINT-DMARC low - DMARC siyosati faqat kuzatuv rejimida (p=none)
dns hodisalari: 2
```

SPF `~all` bilan tugaydi va `statushost.test` yozuvini `include` qiladi, ya'ni uchinchi tomon ham domen nomidan yubora oladi. DMARC `p=none`. Ikki so'rov DNS logida: bu hajmdagi so'rovlar odatiy pochta trafikidan farq qilmaydi.

### Mashq: hisobot uchun umumlashtirish

Starter ma'lumotni o'zgartirmay qaytaradi: ismlar va to'liq manzillar hisobotga tushib ketadi.

```pt run
type P = { name: string; dept: string; email?: string; sources: string[] };

function summarize(people: P[]) {
  // TODO: bo'lim bo'yicha umumlashtiring va niqoblang
  return people.map((p) => ({ dept: p.dept, people: 1, emails: p.email ? 1 : 0, sample: p.email ?? "" }));
}

const list = pt.lab().osint.people();
console.log(JSON.stringify(summarize(list)));
```

```pt test
const p = (name: string, dept: string, email?: string) => ({ name, dept, email, sources: ["sayt"] });
const data = [p("A B", "moliya"), p("C D", "IT", "c.d@avtopark.test"), p("E F", "IT"), p("G H", "IT", "g.h@avtopark.test")];
const out = () => summarize(data);
check("bo'limlar umumlashtirilgan va tartiblangan", () => out().map((r) => r.dept).join() === "IT,moliya");
check("sonlar to'g'ri", () => out()[0].people === 3 && out()[0].emails === 2 && out()[1].people === 1);
check("namuna niqoblangan", () => out()[0].sample === "c***@avtopark.test");
check("manzilsiz bo'limda sample bo'sh", () => out()[1].sample === "" && out()[1].emails === 0);
check("ism va to'liq manzil sizmaydi", () => !JSON.stringify(out()).includes("A B") && !JSON.stringify(out()).includes("c.d@"));
```

## Qachon qo'llamaslik kerak

**Maqsadsiz yig'ish.** Infratuzilma testida odamlar razvedkasi kerak bo'lmasligi mumkin. RoE'da yo'q bo'lsa, qilmang.

**Shaxsiy akkaunt va oila.** Ochiq bo'lsa ham engagement doirasidan tashqarida. Rahbariyat uchun shaxsiy xavf bahosi so'ralsa, u alohida rozilik va asos talab qiladigan alohida ish.

**Sizgan parollarni yig'ish va sinash.** Buzilgan bazalardan yuklab olish va login'da tekshirish yangi ruxsatsiz ishlov va kirishdir. Parol auditi faqat mijozning ruxsati bilan uning o'z ma'lumoti ustida (6-modul).

**Xodimni "aybdor" qilish.** Hisobot shaxsni emas, jarayonni tanqid qiladi: "IT xodimi forumda yozgan" emas, "texnik tafsilot ochiq e'lon qilinmasligi bo'yicha qoida yo'q".

## Himoyachi nuqtai nazaridan

Ochiq manbadan o'qishni aniqlab bo'lmaydi, shuning uchun himoya kamaytirish va oqibatni yumshatishda. Vakansiya va ma'ruzalar uchun ko'rib chiqish ro'yxati, rol qutilari (`support@`, `hr@`) orqali aloqa, pochtada SPF va DMARC'ni `reject` gacha olib borish, phishing-resistant MFA (52-dars), login portalida ko'p akkauntga bir xil parol urinishini kuzatish (51-dars), moliyaviy so'rovlarni ikkinchi kanal bilan tasdiqlash. Xodimlarga o'qitishda ularning shaxsiy ma'lumotini namoyish qilmang.

Hisobotda: kuzatuv, manba turi, xavf, tavsiya. Dalil uchun niqoblangan namuna yetadi; to'liq ro'yxat kerak bo'lsa, alohida, himoyalangan ilova sifatida va o'chirish muddati bilan beriladi.

## Xulosa

- `T1589` shaxs identifikatsiyasi, `T1591` tashkilot ma'lumoti: tahlil tashkilot va rol darajasida.
- Ochiq turgan ma'lumot ham shaxsga doir: maqsad, zarur hajm va saqlash muddati qoidalari qo'llanadi (O'RQ-547).
- Odamlarga xat, qo'ng'iroq yoki profil orqali tegish RoE'da alohida ruxsat talab qiladi.
- Email formati va `p=none` topilmalari MFA, monitoring va DMARC'ni kuchaytirish tavsiyasiga aylanadi.
- Hisobot umumlashtirilgan va niqoblangan; to'liq ma'lumot muddat tugagach o'chiriladi.
