---
n: 110
slug: karyera
title: "Karyera: rollar, portfolio, sertifikatlar va o'z laboratoriyangiz"
summary: "Himoya sohasidagi rollar (NICE Framework), xavfsiz uy laboratoriyasi, ish namunasi bo'lgan yozma tergov hisoboti, CompTIA CySA+ haqida rasmiy faktlar va halol o'sish yo'li."
duration: 45
sources:
  - id: nist-nice
    note: "NICE Framework: kategoriyalar va Protection and Defense ish rollari; komponentlar 2.2.0 (2026-04-28)"
  - id: security-onion
    note: "Security Onion: bepul va ochiq platforma; 3-versiya hujjatidagi minimal uskuna talablari"
  - id: wazuh
    note: "Wazuh quickstart: all-in-one o'rnatish va agentlar soniga qarab tavsiya etilgan resurslar"
  - id: comptia-cysa
    note: "CompTIA CySA+ V4 (CS0-004): 2026-06-23 da chiqqan, imtihon formati va domenlar"
quiz:
  - q: "Ish beruvchiga eng ishonchli ko'rinadigan namuna qaysi?"
    options:
      - "O'ttizta vosita va buyruq nomi daraja bilan sanalgan ro'yxat"
      - "O'z laboratoriyasidagi izdan fakt, dalil va cheklovli hisobot"
      - "Ruxsat so'ramay skanerlangan begona saytdan topilgan zaifliklar hisoboti"
      - "Ommaviy repozitoriydan olingan, sinalmagan qoidalar to'plami"
    answer: 1
    explain: "Yozma namuna fikrlash va halollikni ko'rsatadi. Ruxsatsiz skanerlash esa qonunbuzarlik va rad etilish sababi."
  - q: "Uy laboratoriyasida qoida nima?"
    options:
      - "Zarar yetkazmasa, internetdagi istalgan IP ni tekshirsa bo'ladi"
      - "Ish joyining real loglarini uyda mashq uchun ishlatish"
      - "O'zingizniki yoki ruxsatli tizim hamda sintetik yoki o'quv ma'lumoti"
      - "Jamoat Wi-Fi'da passiv tinglash ruxsatsiz ham mumkin"
    answer: 2
    explain: "Ruxsatsiz kirish 278-2 doirasiga tushishi mumkin; ish loglari shaxsga doir ma'lumot va ish beruvchi mulki."
  - q: "CySA+ haqida 2026-yil dekabr holatiga to'g'risi?"
    options:
      - "V3 ham, V4 ham chiqmagan: joriy versiya CS0-002, imtihon faqat amaliy"
      - "Sertifikat olgan nomzodga SOC ishi kafolatlanadi va tajriba so'ralmaydi"
      - "CS0-004 joriy; 4 yil tajriba majburiy shart"
      - "Joriy versiya CS0-004; 4 yilga yaqin tajriba tavsiya qilinadi"
    answer: 3
    explain: "CompTIA sahifasi shunday yozadi: V4 2026-06-23 da chiqdi, tavsiya etilgan tajriba 4 yilga yaqin. Bu kirish sharti emas, tavsiya."
  - q: "NICE Framework nimaga yordam beradi?"
    options:
      - "Ish rollarining vazifa, bilim va ko'nikmasini umumiy tilda ta'riflash"
      - "Mutaxassisga rol bo'yicha rasmiy litsenziya berish va uni davriy ravishda yangilash"
      - "Har bir ish roli uchun oylik maosh oralig'ini va lavozim darajasini belgilash"
      - "SOC uchun SIEM va boshqa vositalarni talablar bo'yicha solishtirib tanlash"
    answer: 0
    explain: "Framework atamalar lug'ati. U rolni tasdiqlamaydi va sertifikat bermaydi."
  - q: "Hisobotda \"hujumchi shubhasiz xodim edi\" yozilgan. Nima qilasiz?"
    options:
      - "Qoldiraman: qat'iy xulosa rahbariyatga tez qaror qabul qilishga yordam beradi"
      - "Akkaunt nomi yetarli dalil, shuning uchun \"shubhasiz\"ni saqlab, vaqtni qo'shaman"
      - "Faktni taxmindan ajratib, ishonch darajasi va muqobil izoh yozaman"
      - "Xodim ismi va lavozimini qo'shib, gapni kuchaytiraman"
    answer: 2
    explain: "Akkaunt harakati odam harakati ekanini isbotlamaydi. Ortiqcha qat'iy ifoda ishonchni yo'qotadi."
task:
  title: "Portfolio hisobotini tekshirish"
  prompt: |
    `review(text)` funksiyasini yozing. Ommaga chiqariladigan yozma namunadagi muammolar ro'yxatini qaytaring (satrlar massivi), tartibsiz bo'lsa ham bo'ladi:
    - quyidagi sarlavhalardan qaysi biri yo'q bo'lsa `"yo'q: <nom>"`: `Qamrov`, `Vaqt chizig'i`, `Dalil`, `Cheklovlar`, `Tavsiya` (sarlavha `## <nom>` satri);
    - quyidagi ruxsat etilgan hujjat va xususiy oraliqlarga kirmaydigan har bir IPv4 uchun `"ip: <manzil>"`. Ruxsat etilgan: `192.0.2.x`, `198.51.100.x`, `203.0.113.x`, `10.x.x.x`, `192.168.x.x`;
    - `.example` bilan tugamaydigan har bir email uchun `"email: <manzil>"`.
  lang: ts
  starter: |
    function review(text: string): string[] {
      // TODO: hozircha hamma matn "toza"
      return [];
    }

    console.log(review("## Qamrov\nManba 198.51.100.7, muallif a.b@kompaniya.uz"));
  solution: |
    function review(text: string): string[] {
      const out: string[] = [];
      const lines = text.split("\n").map((l) => l.trim());
      for (const h of ["Qamrov", "Vaqt chizig'i", "Dalil", "Cheklovlar", "Tavsiya"]) if (!lines.includes(`## ${h}`)) out.push(`yo'q: ${h}`);
      const ok = /^(192\.0\.2|198\.51\.100|203\.0\.113|192\.168)\.|^10\./;
      for (const ip of text.match(/\b\d{1,3}(\.\d{1,3}){3}\b/g) ?? []) if (!ok.test(ip)) out.push(`ip: ${ip}`);
      for (const m of text.match(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g) ?? []) if (!m.endsWith(".example")) out.push(`email: ${m}`);
      return out;
    }

    console.log(review("## Qamrov\nManba 198.51.100.7, muallif a.b@kompaniya.uz"));
  solutionNotes: |
    - Sarlavha borligi mazmun sifatini isbotlamaydi: bu faqat minimal to'r.
    - IP va email tekshiruvi ismlar, host nomlari va skrinshotlarni ko'rmaydi; nashrdan oldin o'zingiz o'qing.
    - `172.16.0.0/12` ni ataylab ruxsatga qo'shmadik, chunki shart shunday; o'z ro'yxatingizni yozib qo'ying.
  checklist:
    - "Besh sarlavha tekshiriladi"
    - "Hujjat va xususiy oraliqdan tashqari IP topiladi"
    - ".example bo'lmagan email topiladi"
    - "Toza matnda bo'sh ro'yxat"
---

## Muammo

Kurs oxiriga keldingiz va savol oddiy: "Endi qayerdan boshlayman?" E'londa bir vaqtning o'zida SIEM, malware tahlili, bulut, uch til va besh yil tajriba so'ralgan. Internetda "uch oyda SOC analyst" va'da qiladigan yo'l xaritalari ko'p. Sizga esa o'zingiz ko'rsata oladigan narsa kerak: qaysi ishni bilasiz, qanday o'ylaysiz, qayerda bilmaysiz.

Bu dars va'da bermaydi. U rollarni ajratadi, xavfsiz mashq joyi va ish namunasi yasash yo'lini beradi.

## Asosiy g'oya

**Rol tanlang, dalil yig'ing.** Sertifikat bilimni tekshiradi, namuna esa ishni ko'rsatadi. Ikkisi bir-birini almashtirmaydi.

### NICE Framework

NIST NICE Framework (komponentlar versiyasi 2.2.0, 2026-04-28) kiberxavfsizlik ishini vazifa, bilim va ko'nikma orqali ta'riflaydi. NIST komponentlaridagi beshta kategoriya: Oversight and Governance, Design and Development, Implementation and Operation, Protection and Defense, Investigation (NICCS portali Cyberspace Effects va Cyberspace Intelligence bilan yettita ko'rsatadi). Protection and Defense ish rollari va kursdagi mos bo'limlar (moslik kurs talqini):

| Ish roli | Kursda yaqin mavzu |
|---|---|
| Defensive Cybersecurity | log, aniqlash qoidalari, triage |
| Incident Response | hodisaga javob, cheklash, tiklash |
| Digital Forensics | dalil, disk va xotira, vaqt chizig'i |
| Threat Analysis | tahdid razvedkasi, ov |
| Vulnerability Analysis | zaiflik boshqaruvi |
| Infrastructure Support | hardening, monitoring infratuzilmasi |
| Insider Threat Analysis | xatti-harakat va maxfiylik chegaralari |

Bitta e'lon bir nechta rolni aralashtirishi odatiy. O'qiyotganda vazifalarni rolga ajrating va qaysisini ko'rsata olishingizni belgilang.

### Halol yo'l xaritasi

Muddat har kimda boshqacha, shuning uchun bosqich tugaganini vaqt emas, natija ko'rsatsin (kurs tavsiyasi):

1. **Tayanch.** Linux, Windows, tarmoq protokollari; bitta logni maydonma-maydon o'qiy olasiz.
2. **Savol berish.** Qidiruv va filtr bilan "nima bo'ldi, qachon, kim" degan savolga javob berasiz.
3. **Qoida va triage.** Qoida yozib, uni yaxshi va yomon ma'lumotda sinaysiz.
4. **Hisobot.** Fakt va taxminni ajratib, boshqa odam takrorlay oladigan yozasiz.
5. **Chuqurlashish.** Bitta yo'nalish: forensics, bulut, identity yoki detection.

## Chuqurroq: uy laboratoriyasi

Laboratoriya uchun eng muhim narsa uskuna emas, chegara:

- faqat **o'z** virtual mashinalaringiz yoki yozma ruxsat berilgan tizim;
- izolyatsiyalangan tarmoq, tashqariga chiqadigan trafik cheklangan;
- sintetik yoki ommaviy o'quv ma'lumoti, ish joyining logi emas;
- hujum vositasi emas, himoya ko'rinishi: log yoqish, qoida yozish, tiklashni sinash;
- o'zgarishdan oldin snapshot, sirlar faqat laboratoriya uchun.

Bepul vositalardan ikkitasi (talablar 2026-12-22 da rasmiy sahifadan; o'rnatishdan oldin tekshiring):

| Vosita | Nima | Hujjatdagi minimum yoki tavsiya |
|---|---|---|
| Security Onion | tarmoq va host ko'rinishi, IDS, log va case boshqaruvi (Suricata, Zeek) | Import: 2 CPU, 4 GB RAM, 100 GB; Eval: 4 CPU, 8 GB, 200 GB, 2 NIC (production uchun emas) |
| Wazuh | agentli monitoring, manager, indexer, dashboard | all-in-one, 1-25 agent: 4 vCPU, 8 GB, 120 GB (90 kunlik ma'lumot uchun) |

Kompyuteringiz kuchsiz bo'lsa, shu kursdagi brauzer laboratoriyasi va bitta Linux VM bilan ham boshlasa bo'ladi: `journalctl`, `auditd`, `ss` kabi himoyachi buyruqlari yetarli material beradi.

### Yozma ish qanday baholanadi

Intervyuda eng ko'p tekshiriladigan narsa fikrlash tartibi. Yaxshi javob yoki hisobot shunday tuzilgan:

- avval savol: nima bo'ldi, qachon, qaysi aktivga tegdi;
- keyin dalil: qaysi manba, qaysi maydon, qaysi vaqt mintaqasi;
- keyin xulosa va uning ishonch darajasi;
- nima bilmaysiz va uni qanday topasiz;
- nima qilasiz: darhol, keyin, uzoq muddatda.

"Bilmayman, lekin shunday tekshiraman" degan javob taxminni ishonch bilan aytishdan yaxshiroq. Rus yoki ingliz tilida qisqa yozishni mashq qiling: hodisada hisobotni boshqa jamoalar o'qiydi, atamalar esa asosan inglizcha.

### Jamoaga qo'shilish

Portfolio eshikni ochadi, ish esa jamoada o'rganiladi. Birinchi oylarda mos kutish: runbookni o'qib bajarish, savol berish, o'z qaroringizni yozib borish va noaniq holatni yuqoriga berishdan uyalmaslik. Alert yopish tezligi emas, yopish sababi tushunarli bo'lishi muhim. O'z xatolaringizni yozib boring: keyingi intervyuda eng kuchli hikoya shulardan chiqadi.

Hamjamiyat ham yordam beradi: ochiq o'quv ma'lumotlari, mashq platformalari va mahalliy uchrashuvlar. Har birida qoida bir xil: faqat ruxsat etilgan doira, begona tizimga tegmaslik va o'rganganingizni halol aytish.

### Rol bo'yicha o'z-o'zini tekshirish

Vakansiyani o'qiganda uch ustunli jadval tuzing: talab, hozir ko'rsata oladigan dalilim, bo'shliq. Bo'shliqlardan bittasini tanlab, ikki haftalik kichik ish qiling va natijani portfolio'ga qo'shing. "Kurs o'tdim" o'rniga "shu iz bo'yicha qoida yozdim, mana sinov natijasi va cheklovi" deyish ancha kuchli.

## Misol: bitta tergov, bitta hisobot

Quyidagi ma'lumot laboratoriyaning sintetik kuni, real tashkilot emas.

> **Ta'lim maqsadida.** Quyidagi iz SSH parolini tanlash va ruxsatsiz kirishni himoyachi log ko'rinishida ko'rsatadi. Bunday amalni ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

```soc run
const day = soc.day({ scenarios: ["ssh-bruteforce"] });
const linux = day.of("linux");
soc.table(soc.q(linux, 'host=www "Failed password" | stats count() as xato, min(time) as birinchi, max(time) as oxirgi by src | sort -xato | head 3'));
soc.table(soc.q(linux, 'host=www src=203.0.113.20 "Accepted" | fields time, message'));
```

```text
 src           | xato | birinchi                 | oxirgi
---------------+------+--------------------------+--------------------------
 203.0.113.20  | 140  | 2026-03-02T22:00:01.365Z | 2026-03-02T22:06:28.348Z
 203.0.113.131 | 3    | 2026-03-03T01:13:47.858Z | 2026-03-03T18:09:19.745Z
 203.0.113.150 | 3    | 2026-03-02T23:45:26.370Z | 2026-03-03T17:27:19.599Z
 time                     | message
--------------------------+----------------------------------------------------------------
 2026-03-02T22:06:32.348Z | Accepted password for deploy from 203.0.113.20 port 51514 ssh2
```

Bitta manbadan 140 xato, boshqa manbalarda ko'pi bilan uchtadan. Olti yarim daqiqada tanlash tugab, bir necha soniyadan keyin kirish bo'lgan. Vaqt UTC: Toshkentda bu 3-mart tongi soat 03:00 atrofi.

Endi xulosani yozamiz va `soc.forensics.checkReport` bilan tekshiramiz. U faqat hisobot shaklini ko'radi: xulosa to'g'riligini emas.

```soc run
const day = soc.day({ scenarios: ["ssh-bruteforce"] });
const rows = day.of("linux").filter((e) => e.src === "203.0.113.20");
const sha256 = soc.forensics.acquire(new TextEncoder().encode(JSON.stringify(rows))).sha256;
const draft = {
  scope: "www SSH, 2026-03-03 (Toshkent)",
  evidence: [{ id: "L1", sha256 }],
  findings: [
    { statement: "Xodim shubhasiz hisobini o'zi bergan", kind: "inference", evidence: [] },
  ],
};
console.log(soc.forensics.checkReport(draft).join("\n"));
const fixed = {
  scope: draft.scope, timezone: "UTC", limitations: ["faqat www auth loglari; parol qayerdan olingani noma'lum"],
  evidence: draft.evidence,
  findings: [
    { statement: "203.0.113.20 dan 140 xatodan keyin deploy hisobiga parol bilan kirildi", kind: "fact", evidence: ["L1"] },
    { statement: "Parol tanlash muvaffaqiyatli bo'lgan", kind: "inference", evidence: ["L1"], confidence: "moderate", alternative: "parol boshqa yo'l bilan sizgan" },
  ],
};
console.log("tuzatilgandan keyin:", soc.forensics.checkReport(fixed).length, "ta eslatma");
```

```text
vaqt mintaqasi ko'rsatilmagan
cheklovlar yo'q
xulosa 1: dalilga havola yo'q
xulosa 1: ishonch darajasi yo'q
xulosa 1: muqobil izoh ko'rib chiqilmagan
xulosa 1: ortiqcha qat'iy ifoda
tuzatilgandan keyin: 0 ta eslatma
```

Namunaga yana ikki narsa qo'shing: darhol cheklash (sessiyani uzish, hisobni bloklash, manbani vaqtincha to'sish) va uzoq muddatli tuzatish (parol bilan SSH ni o'chirish, kalit va MFA, urinish cheklovi). Kirishdan keyin `deploy` hisobidan root huquqida buyruq ishlatilgani ham logda bor: demak scoping kirish bilan tugamaydi.

### Portfolio nimadan iborat

- bir-ikki sahifalik tergov hisoboti;
- bitta aniqlash qoidasi, sinov ma'lumoti va false positive izohi;
- bitta hardening yoki tiklash sinovi: oldin, o'zgarish, keyin;
- o'z xatoingiz va undan saboq (blameless ruhda, 94-dars).

Ish joyi ma'lumoti, mijoz nomi, ichki IP va skrinshotlarni hech qachon qo'ymang. Namuna sintetik bo'lsa, buni yozing.

### Sertifikat: CySA+ misoli

CompTIA CySA+ V4 (CS0-004) 2026-06-23 da chiqqan. Ko'pi bilan 85 savol, 165 daqiqa, o'tish bali 750 (100-900 shkalada). Domenlar: Security Operations 34%, Vulnerability Management 26%, Incident Response and Management 24%, Reporting and Communication 16%. CompTIA 4 yilga yaqin SOC yoki zaiflik tahlilchisi tajribasini tavsiya qiladi. V3 ning inglizcha imtihoni uchun e'lon qilingan yopilish sanasi: 2026-12-22. Ro'yxatdan o'tishdan oldin rasmiy sahifani qayta o'qing.

Boshlovchi uchun bu birinchi qadam bo'lishi shart emas. Ish e'lonlari qaysi sertifikatni so'rashini o'zingiz tekshiring; narx va talab vaqt bilan o'zgaradi.

### Mashq: portfolio hisobotini tekshirish

```soc run
function review(text: string): string[] {
  // TODO: hozircha hamma matn "toza"
  return [];
}

console.log(review("## Qamrov\nManba 198.51.100.7, muallif a.b@kompaniya.uz"));
```

```soc test
const full = "## Qamrov\n## Vaqt chizig'i\n## Dalil\n## Cheklovlar\n## Tavsiya\n";
check("toza matn", () => review(full + "manba 203.0.113.20, host 10.20.10.5, aloqa a@avtopark.example").length === 0);
check("yo'q sarlavha topiladi", () => review("## Qamrov\n## Dalil").includes("yo'q: Cheklovlar"));
check("ommaviy IP topiladi", () => review(full + "server 8.8.8.8").includes("ip: 8.8.8.8"));
check("real email topiladi", () => review(full + "yozdi: a.b@kompaniya.uz").includes("email: a.b@kompaniya.uz"));
check("hujjat oralig'i ruxsat", () => !review("192.0.2.5 198.51.100.9").some((x) => x.startsWith("ip:")));
```

### Laboratoriyadan hisobotgacha: bitta hafta namunasi

Muddat emas, tartib muhim. Bitta kichik loyiha quyidagicha borishi mumkin: o'z VM da auth logni markazga yuborish va soatni sinxronlash; o'zingizning akkauntingizga noto'g'ri parol kiritib, izini ko'rish; shu izga qoida yozib, zararsiz kirish bilan false positive'ni sinash; tiklash uchun konfiguratsiyani saqlab, buzib, qaytarish; oxirida ikki sahifalik hisobot. Har qadamda nima kutgan edingiz va nima chiqdi, deb yozing. Kutilmagan natija eng qimmatli qism: parser maydonni yo'qotgani yoki soat siljigani kabi.

Hisobotni bir kun o'tib qayta o'qing: notanish odam buyruq va so'rovlaringizni takrorlay oladimi? Takrorlay olmasa, u hisobot emas, eslatma.

## Qachon qo'llamaslik kerak

**Sertifikat yig'ishni amaliyot o'rniga qo'ymang.** Savolga javob berib, logni o'qiy olmaslik intervyuda bilinadi.

**Ruxsatsiz "amaliyot" qilmang.** Begona sayt, tarmoq yoki Wi-Fi ni tekshirish portfolio emas, huquqbuzarlik.

**Katta laboratoriyadan boshlamang.** Sozlash oylab cho'zilsa, tahlil ko'nikmasi o'smaydi. Kichik ma'lumot va aniq savoldan boshlang.

**Hamma yo'nalishni birdan olmang.** Bitta rol, bitta namuna, keyin keyingisi.

### Ko'p uchraydigan xatolar

| Xato | Nega zararli | O'rniga |
|---|---|---|
| Faqat video va kurs sertifikati bilan ariza berish | ishni qanday bajarishingiz ko'rinmaydi | bitta hisobot va bitta qoida |
| Hisobotda real ichki manzil va ism qoldirish | maxfiylik buziladi, ish beruvchi buni ko'radi | sintetik ma'lumot va tekshiruv |
| Barcha yo'nalishni birdan o'rganish | hech birida chuqurlik yo'q | bitta rol, keyin kengayish |
| Bilmasligini yashirish | birinchi savoldayoq bilinadi | nimani tekshirishni ayting |

### Kurs xaritasi sizning portfolio'ngizda

Kursda bajargan mashqlaringiz allaqachon xomashyo. Log va parsing darslaridan "qaysi maydon yo'qoldi va uni qanday topdim" degan qisqa yozuv chiqadi. Aniqlash darslaridan qoida, sinov hodisalari va false positive izohi. Hodisaga javob darslaridan cheklash qarori va uning xarajati. Forensics darslaridan vaqt chizig'i va ishonch darajasi. Ularni shundayligicha ko'chirmang: o'z so'zingiz bilan, o'z laboratoriyangizdagi ma'lumotda qayta bajaring, aks holda intervyuda birinchi "nega" savolida to'xtab qolasiz.

Bir narsani halol yozing: nima sintetik. "Haqiqiy kompaniya hodisasi" deb ko'rsatilgan o'quv namunasi ishonchni butunlay yo'q qiladi. Sintetik ekani esa kamchilik emas, chunki baholanadigan narsa sizning usulingiz.

### Intervyuda savol

Ko'p so'raladigan savol turi: "Alert keldi, nima qilasiz?" Javobni ketma-ketlik bilan bering: alert nimani aniq ko'rgan, qaysi aktiv va akkaunt, qo'shimcha qaysi manbani ochaman, qachon eskalatsiya qilaman va qaysi holatda qoidani tuzatishni taklif qilaman. Bu javob vosita nomidan mustaqil, shuning uchun har qanday jamoada ishlaydi.

## Amalda nima qilish kerak

- NICE jadvalidan bitta rol tanlang va uch vazifasini yozing;
- o'z VM yoki shu laboratoriyada bitta iz bo'yicha hisobot yozing;
- hisobotni nashrdan oldin shaxsiy ma'lumot uchun tekshiring;
- bir tanish mutaxassisdan o'qib berishini so'rang va tuzating;
- sertifikatni e'lonlar va imkoniyatga qarab rejalang.

Keyingi darslar kursning yakuniy loyihasi: uch kunlik hodisani boshidan oxirigacha o'zingiz olib borasiz, va uning hisoboti portfolio uchun eng yaxshi nomzod.

## Xulosa

- NICE rollar uchun umumiy til beradi, lekin litsenziya emas.
- Uy laboratoriyasining chegarasi uskunadan muhimroq: faqat o'z tizimingiz va sintetik ma'lumot.
- Yozma namuna fakt, taxmin, cheklov va tavsiyani ajratadi.
- Sertifikat bilimni tekshiradi; uning shartlarini rasmiy sahifadan tekshiring.
- Va'da emas, takrorlanadigan natija yo'l ko'rsatsin.
