---
n: 92
slug: intervyu-jarayoni
title: "Texnik intervyu: bosqichlar va nima baholanadi"
summary: "Texnik intervyu jarayoni: test, onlayn topshiriq, uyga vazifa, phone screen va onsite bosqichlari; kodlash raundida baholanadigan to'rt yo'nalish (muloqot, masala yechish, texnik malaka, testlash); natija qanday chiqarilishi; noaniq shartni aniqlashtirish bir xil masalada ikki xil javob berishi ko'rsatilgan mashq bilan."
duration: 45
sources:
  - id: tih
    note: "Software Engineer interview guide: intervyu formatlari (quiz, onlayn topshiriq, uyga vazifa, phone screen, onsite) va ularning uchrash chastotasi; Coding interview rubrics: to'rt yo'nalish va baholash darajalari; Coding interview best practices: aniqlashtiruvchi savollar, test bosqichi"
  - id: google-interview
    note: "How we hire sahifasi: bir yirik kompaniyaning o'z jarayoni (assessment, recruiter suhbati, interview, qaror), structured interviewing va rubric, ochiq savollar, brainteaser yo'qligi, AI vositalariga qo'yilgan cheklov"
  - id: skiena
    note: "Kirish bobi (Introduction to Algorithm Design): masalani avval aniq qo'yish va to'g'riligini asoslash kerakligi haqida umumiy fikr"
quiz:
  - q: "Nomzod masalani eshitib, bir og'iz so'z demay 20 daqiqada to'g'ri kod yozdi, lekin birorta test misolini ishlatmadi va 'tayyor' dedi. Rubric'ning qaysi yo'nalishlari zaif qoladi?"
    options:
      - "Faqat texnik malaka: kod ishlatib ko'rilmagani sababli u to'g'ri deb baholanmaydi"
      - "Faqat masala yechish: yondashuv og'zaki aytilmagani uchun yechim hisobga olinmaydi"
      - "Muloqot va testlash: fikrlash jarayoni ko'rinmadi, kod misollarda tekshirilmadi"
      - "Hech qaysi: 20 daqiqada yozilgan to'g'ri kod to'rtala yo'nalishni ham qoplaydi"
    answer: 2
    explain: "Rubric to'rt yo'nalishni alohida baholaydi. Jim kodlash muloqot signalini bermaydi (aniqlashtiruvchi savol, yondashuvni aytish, kod davomida izoh). Test misollari bilan tekshirmaslik va 'tayyor' deb e'lon qilish testlash signalining yo'qligi. To'g'ri javob texnik malaka va qisman masala yechishni qoplaydi, xolos."
  - q: "ids = [2, 1, 3, 1, 2] da 'birinchi takrorlangan id'ni topish so'ralgan. Ikki talqin: (a) qiymati keyin yana uchraydigan eng chap element, (b) ikkinchi marta uchrashi eng erta bo'lgan qiymat. Natijalar?"
    options:
      - "(a) 2, (b) 1"
      - "(a) 1, (b) 2"
      - "Ikkalasi ham 1"
      - "Ikkalasi ham 2"
    answer: 0
    explain: "(a) chapdan boshlab har bir elementni qolgan qismda qidiradi: 2 keyin indeks 4 da yana uchraydi, shuning uchun 2. (b) massivni bir marta o'tadi: ikkinchi marta ko'rilgan birinchi qiymat 1 (indeks 3), 2 esa indeks 4 da. Shartni aniqlashtirmasdan kod yozish noto'g'ri masalani yechishga olib keladi."
  - q: "Bitta phone screen raundida interviewer nomzodga 'leaning hire' ham bermadi. Tech Interview Handbook tavsifiga ko'ra odatda nima bo'ladi?"
    options:
      - "Nomzod keyingi raundlarga o'tadi, chunki yakuniy baho barcha raundlardan so'ng qo'yiladi"
      - "To'liq siklga o'tmaydi; signal noaniq bo'lsa, qo'shimcha phone screen bo'lishi mumkin"
      - "Nomzod avtomatik ravishda boshqa jamoaga yo'naltirilib, o'sha yerda to'liq siklga kiradi"
      - "To'liq sikl baribir o'tkaziladi va boshqa interviewerlar bu bahoni muhokamada bekor qiladi"
    answer: 1
    explain: "Phone screen raundida odatda bitta interviewer bo'ladi, shuning uchun 'pass' ekvivalenti (leaning hire va undan yuqori) olinmasa, to'liq siklga o'tilmaydi. Aniq signal chiqmagan bo'lsa, qo'shimcha phone screen taklif qilinishi mumkin. To'liq siklda esa aralash natijalar muhokama qilinadi, bu boshqa bosqich."
  - q: "indexOf bilan har bir elementni qolgan qismda qidiruvchi yechim va Set bilan bir o'tishda ishlaydigan yechim takrorsiz n = 4000 elementli massivda mos ravishda necha taqqoslash/tekshiruv qiladi?"
    options:
      - "7 998 000 va 4000: birinchisi kvadratik"
      - "4000 va 4000: ikkalasi ham chiziqli"
      - "4000 va 7 998 000: Set ko'proq ish qiladi"
      - "16 000 000 va 4000: birinchisi n * n qadam"
    answer: 0
    explain: "Takror yo'q bo'lsa indexOf yechimi i-qadamda n - i - 1 ta element ko'radi: (n-1) + (n-2) + ... + 0 = n(n-1)/2 = 7 998 000. Set yechimi har elementga bitta has va bitta add qiladi, jami 4000 ta o'tish. Darsdagi hisoblagich aynan shu sonlarni chiqardi."
  - q: "Interviewda vaqt tugab, siz regex o'rniga split bilan chala yechim yozdingiz. Qaysi xatti-harakat yaxshiroq signal beradi?"
    options:
      - "Indamay qoldirish: interviewer sezmasa, chala joy bahoga ta'sir qilmaydi"
      - "Kodni ideal deb taqdim etish: ishonch bilan gapirish kuchli signal beradi"
      - "Hammasini boshidan yozishga urinish: chala kod umuman hisobga olinmaydi"
      - "Qisqartirilgan joyni aytib, vaqt bo'lsa nima qilishingizni tushuntirish"
    answer: 3
    explain: "Tech Interview Handbook tavsiyasi: yo'lni qisqartirsangiz, buni ovoz chiqarib ayting va vaqt cheklovi bo'lmasa nima qilishingizni tushuntiring. Bu texnik malaka va muloqot signallarini beradi. Indamaslik yoki chala kodni mukammal deyish interviewerga xato haqida ogohlantirmaydi, boshidan yozish esa vaqtni yeydi."
  - q: "Bir kompaniyaning rasmiy sahifasida structured interviewing tasvirlangan. Uning asosiy g'oyasi nima?"
    options:
      - "Har bir nomzodga boshqa-boshqa masala beriladi, qaror interviewerning shaxsiy taassuroti bilan"
      - "Bitta lavozimga ko'rilayotgan hamma nomzod bir xil rubric bo'yicha baholanadi"
      - "Faqat brainteaser savollar beriladi"
      - "Faqat onlayn test natijasi hisobga olinadi"
    answer: 1
    explain: "Sahifada aytilishicha, har bir nomzod aniq rubric'lar bilan baholanadi va bir lavozim uchun hamma uchun bir xil rubric ishlatiladi, shunda nomzodlar bir xil mezonlar bilan solishtiriladi. Shaxsiy taassurot va brainteaser'lar bunga qarama-qarshi (sahifada brainteaser yo'qligi alohida ta'kidlangan)."
task:
  title: "Birinchi takrorlangan id"
  prompt: |
    So'rovlar logidagi mijoz id'lari ketma-ketligi berilgan. `firstDuplicate(ids)` funksiyasi **ikkinchi marta uchrashi eng erta bo'lgan** qiymatni qaytarsin, ya'ni massivni chapdan o'ngga o'qiyotganda birinchi bo'lib "bu id oldin ko'rilgan" deb aytiladigan qiymat. Takror bo'lmasa `-1`.

    Cheklovlar: 0 <= ids.length <= 100000, qiymatlar butun sonlar (manfiy ham bo'lishi mumkin). Vaqt: O(n).

    Misollar:
    - `firstDuplicate([2, 1, 3, 1, 2])` -> `1` (1 ning ikkinchi uchrashi indeks 3 da, 2 niki indeks 4 da)
    - `firstDuplicate([5, 6, 7])` -> `-1`
    - `firstDuplicate([1, 2, 3, 2, 1])` -> `2`
  lang: ts
  starter: |
    function firstDuplicate(ids: number[]): number {
      // Chapdan boshlab, qiymati keyin yana uchraydigan birinchi elementni oladi
      for (let i = 0; i < ids.length; i++) {
        if (ids.indexOf(ids[i], i + 1) !== -1) return ids[i];
      }
      return -1;
    }

    console.log(firstDuplicate([2, 1, 3, 1, 2]));
  solution: |
    function firstDuplicate(ids: number[]): number {
      const seen = new Set<number>();
      for (const id of ids) {
        if (seen.has(id)) return id;
        seen.add(id);
      }
      return -1;
    }

    console.log(firstDuplicate([2, 1, 3, 1, 2]));
  solutionNotes: |
    - Shartni to'g'ri talqin qilish asosiy: "birinchi takror" bu ikkinchi marta uchrashi eng erta qiymat. Starter qiymati keyin uchraydigan eng chap elementni oladi va [2, 1, 3, 1, 2] da 2 qaytaradi.
    - Massivni bir marta o'tamiz, ko'rilgan qiymatlarni Set da saqlaymiz. Qiymat Set da bor bo'lsa, bu aynan ikkinchi marta uchrashi va u eng erta bo'ladi, chunki o'tish tartib bo'yicha.
    - Vaqt O(n) (Set operatsiyalari o'rtacha O(1)), xotira O(n). Starter O(n^2): har bir i uchun indexOf qolgan qismni qidiradi.
    - Nozik joylar: bo'sh massiv -1; manfiy qiymatlar Set uchun muammo emas; massiv o'zgartirilmaydi.
  checklist:
    - "[2, 1, 3, 1, 2] uchun 1 qaytadi, 2 emas"
    - "Bo'sh massiv va takrorsiz massivda -1 qaytadi"
    - "Manfiy qiymatlar va [4, 4] kabi qo'shni takror to'g'ri ishlaydi"
    - "100000 elementli kirishda sekinlashmaydi (O(n))"
---

## Muammo

Sardor 300 ta masala yechgan. Intervyuda masalani eshitdi, darhol kod yozishga o'tirdi va 25 daqiqada ishlaydigan yechim chiqardi. Bir og'iz so'z demadi, test misollarini ham ishlatmadi, "tayyor" dedi. Natija: rad. Sardor tushunmadi, chunki yechim to'g'ri edi.

Sabab shundaki, texnik intervyu yakuniy javobni tekshiradigan imtihon emas. Interviewer sizni kuzatadi va har bir yo'nalish bo'yicha signal yig'adi: masalani to'g'ri tushundingizmi, yondashuvlarni solishtira oldingizmi, kodni toza yozdingizmi, uni o'zingiz tekshirdingizmi. Bu darsda jarayonning bosqichlarini va baholash mezonlarini ko'ramiz, keyingi darslarda esa har bir mezon uchun aniq texnika o'rganamiz.

Dastlab oddiy misol. Log'dagi mijoz id'lari orasidan "birinchi takrorlangan"ini topish kerak. Ikki xil o'qish mumkin va ularning javobi farq qiladi:

```ts run
// (a) Qiymati keyin yana uchraydigan eng chap element
function firstByPosition(ids: number[]): number {
  for (let i = 0; i < ids.length; i++) {
    if (ids.indexOf(ids[i], i + 1) !== -1) return ids[i];
  }
  return -1;
}

// (b) Ikkinchi marta uchrashi eng erta bo'lgan qiymat
function firstBySecondSeen(ids: number[]): number {
  const seen = new Set<number>();
  for (const id of ids) {
    if (seen.has(id)) return id;
    seen.add(id);
  }
  return -1;
}

const samples: number[][] = [[2, 1, 3, 1, 2], [5, 6, 7], [4, 4], [1, 2, 3, 2, 1], []];
for (const ids of samples) {
  console.log(`${JSON.stringify(ids)} a=${firstByPosition(ids)} b=${firstBySecondSeen(ids)}`);
}
```

```text
[2,1,3,1,2] a=2 b=1
[5,6,7] a=-1 b=-1
[4,4] a=4 b=4
[1,2,3,2,1] a=1 b=2
[] a=-1 b=-1
```

`[2,1,3,1,2]` da javoblar farq qiladi. Agar nomzod "birinchi takror" nimani anglatishini so'ramasa, ikkala yechim ham "to'g'ri" bo'lib ko'rinadi, lekin bittasi noto'g'ri masalani yechadi. Intervyuda aynan shu holat ko'p uchraydi: shartlar ataylab to'liq aytilmaydi. Bu masalaga mashq oxirida qaytamiz.

## Asosiy g'oya

### Jarayon bosqichlari

Tech Interview Handbook texnik jarayonda uchraydigan formatlarni erta bosqichdan kechgisigacha shunday tartiblaydi:

1. **Quiz.** Aniq javobli qisqa savollar ("4 & 5 nechaga teng?", "bubble sort murakkabligi?"). Ularni rekruter yoki avtomat tekshira oladi. Handbook bu formatni "ba'zan uchraydi" deydi.
2. **Onlayn kodlash topshirig'i.** Aniq kirish va chiqishli masala, brauzerdagi muharrirda yechiladi. Bu ham "ba'zan uchraydi".
3. **Uyga vazifa (take home).** Kattaroq mini-loyiha. Handbook bu formatni "kam uchraydi" deydi va ko'proq startaplar va kichik kompaniyalarda uchrashini yozadi, chunki u ikkala tomondan ko'p vaqt oladi.
4. **Phone screen.** Telefon yoki video orqali suhbat va umumiy muharrirda masala. Handbook bu formatni "keng tarqalgan" deydi: har bir nomzod kamida bir marta duch keladi. Muharrir kodni ishga tushirishga imkon bersa ham, odatda buni ishlatmaslik so'raladi.
5. **Onsite.** Odatda bir necha raund (kodlash, system design, behavioral), bir necha soat davom etadi. Handbook buni "deyarli doim" deb belgilaydi.

Bu faqat umumiy tasvir: aniq tarkib kompaniya va lavozimga qarab farq qiladi. Yirik kompaniyalardan birining o'z karyera sahifasida jarayon shunday yoziladi: ba'zan assessment (ish uslubi bo'yicha test yoki, lavozimga qarab, kodlash mashqi), rekruter bilan bir-ikki qisqa suhbat, lavozimga qarab kichik loyiha topshirig'i, so'ng interviewerlar paneli bilan intervyular, oxirida hamma ma'lumotni jamlab qaror. Sahifada jarayon odatda 6-8 hafta davom etishi va bosqichlarning bir qismi bo'lishi mumkinligi aytilgan. Demak, qaysi bosqichlar bo'lishini rekruterdan so'rash kerak, taxmin qilish emas.

### Nima baholanadi: to'rt yo'nalish

Handbook yirik kompaniyalarning kodlash raundi rubric'larini umumlashtirib, ularni to'rt yo'nalishga ajratadi (atamalar kompaniyaga qarab farq qilishi mumkin):

| Yo'nalish | Interviewer nimani ko'radi |
|---|---|
| Muloqot | Aniqlashtiruvchi savollar, yondashuv va uning sabablarini aytish, kodlash paytida ham gapirish, tartibli va qisqa tushuntirish |
| Masala yechish | Masalani tushunish, tizimli yondashuv, optimallashtirilgan yechim, vaqt va xotira murakkabligini to'g'ri aniqlash, katta maslahatsiz ishlash; ilg'or darajada bir nechta yechim va ularning trade-off'lari |
| Texnik malaka | Muhokama qilingan yechimni xatosiz kodga aylantirish, toza va sodda implementatsiya, tartibli nomlash, takrorsiz kod, til imkoniyatlarini bilish |
| Testlash | Oddiy va chekka holatlar bo'yicha tekshirish, xatolarni topib tuzatish, kodni tizimli tekshirish (debugger kabi qadam-baqadam) |

Muhim kuzatish: bu jadvalda "to'g'ri javob" degan alohida qator yo'q. To'g'ri ishlaydigan yechim "masala yechish" va "texnik malaka"ning bir qismi, xolos. Sardorning rad etilishi ham shundan: to'rt yo'nalishdan ikkitasida (muloqot va testlash) u signal bermadi.

### Natija qanday chiqariladi

Handbook'ga ko'ra baholash ikki usulda bo'ladi: har yo'nalishga alohida ball (masalan 1-4) berib yig'ish, yoki umumiy natijaga bitta ball. Darajalar odatda: strong hire, hire, no hire, strong no hire; ba'zi kompaniyalarda qaror qila olmaslik uchun o'rta daraja ham bor. Qaror matematik chegaraga emas, ko'rsatilgan umumiy natijaga tayanadi.

Bu qanday ishlashi:

- **Phone screen.** Odatda bitta interviewer bo'ladi. Agar u "leaning hire" ga teng yoki undan yuqori "pass" bermasa, to'liq siklga o'tilmaydi. Aniq signal olinmagan bo'lsa, qo'shimcha phone screen taklif qilinishi mumkin.
- **To'liq sikl.** Ko'p kompaniyalar nomzodni hamma raundlardan o'tkazib, so'ng yakuniy paketga qarab qaror qiladi. Aralash natijalar (bir raund yaxshi, boshqasi yomon) bo'lsa, interviewerlar ko'rsatilgan signallarga tayanib muhokama qiladi.
- **Qo'shimcha raund.** Biror jihat baholanmay qolsa (ikki kodlash interviewerida o'xshash savol chiqqan bo'lsa) yoki signal aralash bo'lsa, qo'shimcha raund bo'lishi mumkin.

Rasmiy karyera sahifasi uchinchi muhim narsani qo'shadi: structured interviewing. Har bir nomzod aniq rubric'lar bilan baholanadi va bir lavozim uchun hamma uchun bir xil rubric ishlatiladi, shunda nomzodlar bir xil mezonlar asosida solishtiriladi. Savollar ochiq (role-related), maqsad nomzod muammoni qanday yechishini, jamoada qanday ishlashini va kuchli tomonlarini ko'rish. Sahifada brainteaser yo'qligi alohida ta'kidlangan.

## Chuqurroq: signal nuqtai nazaridan

### Asosiy va ilg'or signallar

Handbook "masala yechish" yo'nalishida asosiy signallarni (masalani tez tushunish, tizimli yondashuv, optimal yechim, murakkablikni to'g'ri aniqlash, katta maslahatsiz bajarish) ilg'or signallardan (bir nechta yechim, trade-off'larni to'g'ri tushuntirish, qo'shimcha savollarga vaqt qolishi) ajratadi. Eng yuqori daraja ikkala guruhni ham, ilg'orlarini qo'shimcha vaqt bilan ko'rsatishni talab qiladi. Amaliy xulosa: asosiy signallarni tez va ishonchli bersangiz, ilg'orlar uchun vaqt qoladi. Birinchi yechimga 35 daqiqa sarflab, tekshirishga vaqt qoldirmaslik eng ko'p uchraydigan xato.

Maslahat olish ham muammo emas: rubric "katta maslahatsiz" deydi, demak kichik yo'naltirish kutilgan. Handbook'ga ko'ra interviewer gapirsa, odatda u maslahat bermoqchi, uni to'xtatmaslik kerak.

### Vaqtni taqsimlash

Handbook yondashuvni muhokama qilish uchun murakkabligiga qarab 5-10 daqiqagacha vaqt ajratilishini yozadi. Qolgani sizning taqsimotingiz. Quyidagi 45 daqiqalik jadval manbadagi qoida emas, shu kursning o'quv tavsiyasi:

| Qadam | Daqiqa | Nima qilinadi |
|---|---|---|
| Savol va misollar | 5 | Shartni qayta ayting, chekka holatlarni so'rang, bitta misolni qo'lda yeching |
| Yondashuv | 8 | Brute force, uning narxi, yaxshilash, murakkablik; interviewer ruxsat bersin |
| Kod | 20 | Ovoz chiqarib, nomlar aniq |
| Tekshirish | 8 | Misol va chekka holatlarni qadam-baqadam yurgizish |
| Murakkablik va savollar | 4 | Yakuniy murakkablik, trade-off, bir nechta savol |

Aniq raqamlar masalaga qarab o'zgaradi, lekin tartib o'zgarmaydi: avval tushunish, so'ng reja, so'ng kod, so'ng tekshirish. Kodni "yakunlandi" deb e'lon qilmang: Handbook interviewer sizdan xatolarni skanerlash va test qo'shishni kutishini yozadi.

### Phone screen va kodni ishga tushira olmaslik

Handbook'ga ko'ra phone screen'da muharrir kodni ishlatishga imkon bersa ham, ko'pincha ishlatishga ruxsat berilmaydi. Shuning uchun to'g'rilikni qo'lda tekshirishga o'rganish kerak: 93-darsdagi freymvork va 96-darsdagi tekshirish ro'yxati aynan shu uchun.

### Qoidalar tez o'zgaradi

Rasmiy karyera sahifasida intervyu paytida AI vositalaridan foydalanish ruxsat etilmasligi aytilgan: ular nomzod interviewer bilan samimiy muloqot qilishini xohlaydi. Boshqa kompaniyada qoida boshqacha bo'lishi mumkin. Qoidalarni taxmin qilmang, rekruterdan so'rang. Shuningdek ikkala manba ham umumiy tasvirni beradi, har bir kompaniya jarayonini o'zgartiradi.

## Misol: noaniq shartni aniqlashtirish

Mana Sardor ishtirok etishi kerak bo'lgan suhbat. Interviewer: "Log'dagi mijoz id'laridan birinchi takrorlanganini toping." Yaxshi javoblar ketma-ketligi:

1. Qayta aytish: "Ya'ni massivda ikki marta uchragan id'lardan birini qaytarishim kerak. Qaysi biri 'birinchi'?"
2. Misol bilan aniqlashtirish: "`[2, 1, 3, 1, 2]` da 1 ni ham, 2 ni ham takror deyish mumkin. Ikkinchi marta uchrashi eng erta bo'lganini (1) qaytaramanmi?" Interviewer tasdiqlaydi.
3. Chegaralar: "Massiv bo'sh bo'lishi mumkinmi? Takror bo'lmasa nima qaytaraman? Qiymatlar manfiy bo'lishi mumkinmi? Uzunlik qancha?" Javob: `-1` qaytariladi, n <= 100 000.
4. Brute force: "Har bir juftni solishtirsam O(n^2), n = 100 000 da bu 5 * 10^9 ga yaqin juft."
5. Yaxshilash: "Ko'rilgan qiymatlarni Set da saqlayman, qiymat Set da bo'lsa ikkinchi marta uchrashi shu, O(n) vaqt va O(n) xotira."
6. Kod, so'ng misol bilan tekshirish.

Shu yerda ikkita yondashuvning narxi: takror yo'q massivda (eng yomon holat) qadamlarni sanaymiz.

```ts run
function stepsIndexOf(ids: number[]): number {
  let steps = 0;
  for (let i = 0; i < ids.length; i++) {
    for (let j = i + 1; j < ids.length; j++) {
      steps++;
      if (ids[j] === ids[i]) return steps;
    }
  }
  return steps;
}

function stepsSet(ids: number[]): number {
  const seen = new Set<number>();
  let steps = 0;
  for (const id of ids) {
    steps++;
    if (seen.has(id)) return steps;
    seen.add(id);
  }
  return steps;
}

for (const n of [1000, 2000, 4000]) {
  const ids: number[] = [];
  for (let i = 0; i < n; i++) ids.push(i);
  console.log(`n=${n} indexOf=${stepsIndexOf(ids)} set=${stepsSet(ids)}`);
}
```

```text
n=1000 indexOf=499500 set=1000
n=2000 indexOf=1999000 set=2000
n=4000 indexOf=7998000 set=4000
```

n ikki baravar oshganda birinchi yechim to'rt baravar, ikkinchisi ikki baravar ko'paydi. Aynan shu kuzatishni interviewerga aytish "masala yechish" yo'nalishidagi murakkablik signalini beradi (2- va 3-darslar).

### Mashq: birinchi takrorlangan id

Starter (a) talqinni va O(n^2) yondashuvni ishlatadi. Uni (b) talqinga va O(n) ga o'tkazing.

```ts run
function firstDuplicate(ids: number[]): number {
  // Chapdan boshlab, qiymati keyin yana uchraydigan birinchi elementni oladi
  for (let i = 0; i < ids.length; i++) {
    if (ids.indexOf(ids[i], i + 1) !== -1) return ids[i];
  }
  return -1;
}

console.log(firstDuplicate([2, 1, 3, 1, 2]));
```

```ts test
check("[2, 1, 3, 1, 2] da ikkinchi uchrashi eng erta qiymat 1", () => firstDuplicate([2, 1, 3, 1, 2]) === 1);
check("Takror yo'q: -1", () => firstDuplicate([5, 6, 7]) === -1);
check("Bo'sh massiv: -1", () => firstDuplicate([]) === -1);
check("Qo'shni takror: [4, 4]", () => firstDuplicate([4, 4]) === 4);
check("[1, 2, 3, 2, 1] da 2", () => firstDuplicate([1, 2, 3, 2, 1]) === 2);
check("Manfiy qiymatlar", () => firstDuplicate([-1, -2, -1, -2]) === -1);
check("Bitta element: takror yo'q", () => firstDuplicate([9]) === -1);
check("n = 30000 takrorsiz va oxirida takror: tez ishlaydi", () => {
  const ids: number[] = [];
  for (let i = 0; i < 30000; i++) ids.push(i);
  ids.push(0);
  return firstDuplicate(ids) === 0;
});
```

## Qachon qo'llamaslik kerak

Bu darsdagi rubric, bosqichlar va maslahatlar model, haqiqat emas. Uni qo'llashda chegaralarni biling:

- **Rubric universal emas.** Handbook o'zi yo'nalishlar "o'xshash" deb yozadi: atamalar va og'irliklar kompaniyadan kompaniyaga farq qiladi. Aniq kompaniya haqida aniq ma'lumotni rekruterdan oling.
- **Mexanik "ideal nomzod" o'yini zarar qiladi.** Aniqlashtiruvchi savol masalaga haqiqatan ta'sir qilishi kerak (yuqoridagi misolda javob o'zgaradi). Savollar ro'yxatini yodlab, hammasini so'rash interviewerga vaqt yo'qotish bo'lib ko'rinadi.
- **Doim gapirish shart emas.** Fikrlash uchun jim turish normal: "bir daqiqa o'ylayman" deb ayting, so'ng natijani ovoz chiqarib bering. Muhimi interviewer jarayonni ko'ra olishi.
- **Real ish intervyu emas.** Haqiqiy loyihada kodni ishga tushirasiz, hujjatlarga qaraysiz, hamkasb bilan maslahatlashasiz. Intervyu uslubini (qo'lda tekshirish, qisqa muddatda yechish) kundalik ishga ko'chirmang.
- **Masala murakkab bo'lsa, shablon yetmaydi.** Bu darsdagi tartib tushunish va muloqot uchun asos, algoritmni esa 10-91-darslardagi texnikalar beradi.

## Intervyuda

Bu butun dars intervyuning o'zi haqida, shuning uchun qisqa amaliy ro'yxat:

- Birinchi daqiqada masalani qayta ayting va bitta misolni birga yeching.
- Chegaralarni so'rang: n qancha, qiymatlar manfiy bo'lishi mumkinmi, bo'sh kirish bormi, takror bormi.
- Yondashuvni kodlashdan oldin ayting, interviewer "boshlang" deganda yozing.
- Kod tugagach "tayyor" demang: tekshirishga o'ting.
- Ko'p uchraydigan xatolar: jim kodlash, noaniq shartni so'ramaslik, test qilmaslik, murakkablikni aytmaslik, interviewer maslahatiga e'tibor bermaslik.
- Masala nomlari bo'yicha: "First Unique Character in a String", "Contains Duplicate", "Two Sum" kabi oddiy masalalar ham aniqlashtiruvchi savol va test bosqichini mashq qilish uchun yaxshi.

## Xulosa

- Intervyu to'g'ri javobni emas, signallar yig'indisini baholaydi: muloqot, masala yechish, texnik malaka va testlash.
- Jarayon odatda quiz, onlayn topshiriq, phone screen va onsite bosqichlaridan iborat; uyga vazifa kam uchraydi. Aniq tarkibni rekruterdan so'rang.
- Phone screen'da odatda bitta interviewer bo'ladi va pass olinmasa to'liq siklga o'tilmaydi; to'liq siklda aralash natijalar muhokama qilinadi.
- Noaniq shart ataylab beriladi: `[2, 1, 3, 1, 2]` da ikki talqin ikki xil javob beradi, shuning uchun aniqlashtirish masala yechishning bir qismi.
- Kodni "tayyor" deb e'lon qilmang: misol va chekka holatlar bilan qo'lda tekshiring, murakkablikni ayting; qisqartirilgan joyni ovoz chiqarib tan oling.
- Rubric va bosqichlar modeldir: kompaniya qoidalari (masalan AI vositalari bo'yicha) farq qiladi, ularni oldindan aniqlang.
