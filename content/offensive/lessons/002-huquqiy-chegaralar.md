---
n: 2
slug: huquqiy-chegaralar
title: "Huquqiy chegaralar: O'zbekiston qonunchiligi, ruxsat xati va javobgarlik"
summary: "Pentest qayerda qonuniy ish, qayerda jinoyat: Jinoyat kodeksining 278-1 - 278-7-moddalari, shaxsga doir ma'lumotlar uchun 141-2 va Ma'muriy kodeksning 46-2-moddasi, O'RQ-764 ning 16, 24 va 31-moddalari. Kursdagi amallarni moddalarga moslash jadvali, ruxsat xati (Permission to Test) tarkibi, uchinchi tomon va ichki xodim holatlari, dalilda ma'lumot minimizatsiyasi va ruxsat xatini tekshirish mashqi."
duration: 55
sources:
  - id: lex-criminal-code
    note: "Jinoyat kodeksi XX1 bobi (278-1 - 278-9) va 141-2-modda; matn AppSec kursining 9 va 96-darslarida lex.uz joriy tahriridan (oxirgi o'zgartirish 04.11.2026) o'qilgan holda olingan"
  - id: lex-cyber
    note: "O'RQ-764 (15.04.2022): 11 (vakolatli organ), 16 (subyektlar majburiyati), 24 (zaiflik haqidagi axborotni oshkor qilish), 31 (muhim axborot infratuzilmasini baholash), 37; AppSec kursining 9-darsi orqali"
  - id: lex-pdp
    note: "O'RQ-547: 4-modda (shaxsga doir ma'lumot ta'rifi), 10 va 19 (zarur va yetarli hajm); javobgarlik moddalari; AppSec kursining 96-darsi orqali"
  - id: nist-800-115
    note: "6.6-bo'lim (Legal Considerations): yuristlar ishtiroki, javobgarlikni cheklash bandlari, maxfiylik kelishuvi, shaxsga doir ma'lumot; Appendix B (RoE shabloni)"
  - id: ptes-pre
    note: "Permission to Test hujjati (doira, imzo, beqarorlik ogohlantirishi, imzosiz boshlamaslik), Dealing with Third Parties, Cloud Services, Validate Ranges"
  - id: lex-admin-code
    note: "Ma'muriy javobgarlik moddalari (155-1, 155-2, 46-2), AppSec 9 va 96-darslar talqini bo'yicha"
quiz:
  - q: "Siz mijozning `status.avtopark.test` sahifasini ham sinamoqchisiz. Nom mijoz domenida, lekin server SaaS provayderniki. Mijoz xatida \"barcha *.avtopark.test\" deyilgan. Nima to'g'ri?"
    options:
      - "Xatda wildcard yozilgan, demak shu nom ostidagi barcha serverlarga ruxsat berilgan"
      - "Faqat HTTP GET so'rovlari bilan, serverga zarar yetkazmasdan sinash mumkin"
      - "Provayderning yozma ruxsatisiz sinalmaydi: mijoz buni bera olmaydi"
      - "Nom mijozniki bo'lgani uchun server kimga tegishli ekani ahamiyatsiz"
    answer: 2
    explain: "PTES Dealing with Third Parties: mijoz uchinchi tomon provayder nomidan gapirmaydi, undan alohida ruxsat olinadi. Wildcard domen nomlarini qamraydi, server egaligini emas. Yengil so'rov ham ruxsatsiz tizimga so'rov bo'lib qoladi."
  - q: "Ruxsat bo'lmagan serverga kirib, mijozlar jadvalidan 20 yozuvni \"isbot uchun\" saqlab oldingiz, hech narsani o'zgartirmadingiz. 278-2 nuqtai nazaridan nima to'g'ri?"
    options:
      - "Hech narsa o'chirilmagani va o'zgartirilmagani uchun modda qo'llanmaydi"
      - "Ruxsatsiz foydalanish bilan nusxalash bor: bu modda sanagan oqibatlardan biri"
      - "Maqsad isbot bo'lgani uchun yaxshi niyat javobgarlikni istisno qiladi"
      - "Modda faqat davlat tizimlaridagi ma'lumotga kirilganda qo'llanadi"
    answer: 1
    explain: "278-2 ruxsatsiz foydalanish axborotning yo'q qilinishi, to'sib qo'yilishi, modifikatsiyalanishi, nusxa ko'chirilishi yoki qo'lga kiritilishiga (yoki tizim ishi buzilishiga) sabab bo'lsa qo'llanadi. XX1 bobda halol tadqiqotchi uchun istisno yo'q."
  - q: "Kompaniyangizning tizim administratori sifatida serverga qonuniy kirish huquqingiz bor. Qoidaga zid tarzda zaxira nusxani o'chirib yubordingiz. Qaysi norma birinchi navbatda ko'riladi?"
    options:
      - "278-3-modda, chunki serverdagi buyruqlar maxsus vosita hisoblanib, alohida jazolanadi"
      - "278-7-modda, chunki tarmoq orqali bog'lanib, ma'lumotga masofadan ta'sir qilingan"
      - "Hech biri: qonuniy kirish huquqi bor xodimning amali faqat ichki intizomiy tartibda ko'riladi"
      - "Ma'muriy kodeksning 155-1-moddasi; zarar va holatga qarab 278-1 yoki 278-4 ham (kurs talqini)"
    answer: 3
    explain: "155-1 aynan tizimga ruxsati bor shaxs qoidani buzib axborot yo'q qilinishi yoki uskuna ishi buzilishiga sabab bo'lsa qo'llanadi. 278-4 va 278-1 ko'p miqdorda zarar yoki jiddiy ziyon talab qiladi; aniq kvalifikatsiya yurist ishi. Ruxsatli kirish har qanday amalga ruxsat emas."
  - q: "Pentest tugadi, topilma tuzatildi. Siz texnik tafsilotli maqola yozmoqchisiz, mijoz ruxsat bermadi. O'RQ-764 24-moddasi bo'yicha nima to'g'ri?"
    options:
      - "E'lon qilmaslik: subyektning ruxsati kerak"
      - "Tuzatilgani uchun erkin e'lon qilsa bo'ladi"
      - "90 kun kutib e'lon qilish qonunda ruxsat etilgan"
      - "Mijoz nomini o'zgartirsa, ruxsat kerak emas"
    answer: 0
    explain: "24-modda ikki shartni qo'yadi: himoya choralari ko'rilgan va subyektning ruxsati bor. 90 kun ayrim xalqaro siyosatlarning muddati, qonun matnidagi shart emas. Nomni o'zgartirish axborotni bezarar qilishi kafolatlanmaydi, shuning uchun ruxsat so'rang."
  - q: "Hisobotga ekran nusxasida haydovchilarning ismi va telefoni ko'rinib turibdi. Eng to'g'ri yondashuv qaysi?"
    options:
      - "Hisobot maxfiy hujjat bo'lgani uchun to'liq ekran nusxasini qoldirish mumkin"
      - "Telefonni yashirish kifoya: ism yakka o'zi shaxsga doir ma'lumot hisoblanmaydi"
      - "Shaxsiy identifikatorlarni yashirib, dalil uchun minimal ko'rinishni qoldirish"
      - "Ekran nusxasini shifrlab, undagi barcha yozuvlarni dalil sifatida saqlab qo'yish"
    answer: 2
    explain: "4-moddaga ko'ra shaxsni identifikatsiya qilish imkonini beradigan har axborot shaxsga doir; ism ham shunday. 10 va 19-moddalar zarur va yetarli hajmni talab qiladi. Shifrlash himoya beradi, lekin ortiqcha yig'ishni oqlamaydi."
  - q: "Bank (muhim axborot infratuzilmasi) rahbari sizni shartnoma bilan baholashga chaqirdi. 31-modda nimani qo'shimcha talab qiladi?"
    options:
      - "Hech narsa: muhim obyektda ham rahbar imzolagan shartnoma yetarli"
      - "Vakolatli organ ruxsati va ixtisoslashtirilgan tashkilotlar ishtiroki"
      - "Xizmat uzilmasligi uchun baholashni faqat ish vaqtidan tashqarida o'tkazish"
      - "Jamoatchilik xabardor bo'lishi uchun baholash natijasini ochiq e'lon qilish"
    answer: 1
    explain: "31-modda muhim axborot infratuzilmasi obyektlarining kiberxavfsizligini baholashni vakolatli organ ruxsati bilan ixtisoslashtirilgan tashkilotlar orqali o'tkazishni belgilaydi. Vakolatli organ 11-moddaga ko'ra Davlat xavfsizlik xizmati."
task:
  title: "Ruxsat xatini tekshirish"
  prompt: |
    `letterProblems(letter)` funksiyasini yozing. U ruxsat xatidagi kamchiliklar ro'yxatini (kodlar) **shu tartibda** qaytaradi:

    1. `signedBy` bo'sh bo'lsa: `"imzo"`.
    2. `signerOwnsSystems` false bo'lsa: `"egalik"` (imzolovchi tizim egasi yoki vakili emas).
    3. `targets` bo'sh bo'lsa: `"doira"`.
    4. `from` yoki `to` yo'q yoki `from` `to` dan katta yoki teng bo'lsa: `"muddat"` (sanalar `YYYY-MM-DD`).
    5. `contacts` 2 tadan kam bo'lsa: `"aloqa"`.
    6. `thirdParties` ichida `consent` false bo'lgan har provayder uchun: `"uchinchi-tomon:<nomi>"`.
    7. `critical` true va `stateApproval` true emas bo'lsa: `"vakolatli-organ"` (O'RQ-764 31-modda).

    Bo'sh ro'yxat xat bu tekshiruvlardan o'tganini bildiradi, xolos.
  lang: ts
  starter: |
    type Letter = {
      signedBy: string;
      signerOwnsSystems: boolean;
      targets: string[];
      from?: string;
      to?: string;
      contacts: string[];
      thirdParties: { name: string; consent: boolean }[];
      critical: boolean;
      stateApproval?: boolean;
    };

    function letterProblems(letter: Letter): string[] {
      // TODO: hozir faqat imzo tekshiriladi
      const out: string[] = [];
      if (!letter.signedBy) out.push("imzo");
      return out;
    }

    console.log(letterProblems({
      signedBy: "Aziz Karimov", signerOwnsSystems: true, targets: ["198.51.100.0/24"],
      from: "2026-03-02", to: "2026-03-06", contacts: ["Aziz Karimov"],
      thirdParties: [{ name: "status-saas", consent: false }], critical: false,
    }));
  solution: |
    type Letter = {
      signedBy: string;
      signerOwnsSystems: boolean;
      targets: string[];
      from?: string;
      to?: string;
      contacts: string[];
      thirdParties: { name: string; consent: boolean }[];
      critical: boolean;
      stateApproval?: boolean;
    };

    function letterProblems(letter: Letter): string[] {
      const out: string[] = [];
      if (!letter.signedBy) out.push("imzo");
      if (!letter.signerOwnsSystems) out.push("egalik");
      if (letter.targets.length === 0) out.push("doira");
      if (!letter.from || !letter.to || letter.from >= letter.to) out.push("muddat");
      if (letter.contacts.length < 2) out.push("aloqa");
      for (const p of letter.thirdParties) if (!p.consent) out.push("uchinchi-tomon:" + p.name);
      if (letter.critical && !letter.stateApproval) out.push("vakolatli-organ");
      return out;
    }

    console.log(letterProblems({
      signedBy: "Aziz Karimov", signerOwnsSystems: true, targets: ["198.51.100.0/24"],
      from: "2026-03-02", to: "2026-03-06", contacts: ["Aziz Karimov"],
      thirdParties: [{ name: "status-saas", consent: false }], critical: false,
    }));
  solutionNotes: |
    - `YYYY-MM-DD` satrlari leksikografik tartibda sana tartibiga mos, shuning uchun `>=` bilan solishtirish yetadi.
    - Har kamchilik alohida kod: rad etish sababi mijozga aniq aytiladi.
    - Bo'sh natija qonuniylikni isbotlamaydi: imzolovchining haqiqiy vakolatini va shartnomani yurist tekshiradi.
    - Muhim infratuzilma belgisi bo'lsa, shartnoma vakolatli organ ruxsati o'rnini bosmaydi.
  checklist:
    - "Imzo va egalik alohida tekshiriladi"
    - "Muddat teskari yoki yo'q bo'lsa rad etiladi"
    - "Ruxsatsiz har uchinchi tomon nomi bilan chiqadi"
    - "Muhim infratuzilmada vakolatli organ ruxsati talab qilinadi"
---

## Muammo

Mijozning IT rahbari telefonda aytadi: "Ha, tekshirib ko'ring, muammo yo'q." Siz skanerni ishga tushirasiz. Uch kundan keyin ma'lum bo'ladiki, IP bloklarining yarmi hosting kompaniyasiniki, rahbarda shartnoma imzolash vakolati yo'q, loglarda esa sizning manzilingizdan minglab urinish bor. Og'zaki "ha" sizni himoya qilmaydi: hech kim uni tasdiqlamaydi, qaysi tizimlarga va qaysi amallarga tegishli ekanini ham hech kim bilmaydi.

Ikkinchi holat: siz o'z ish beruvchingizning administratorisiz va "qiziqib" hamkasblaringizning fayl serveridagi papkalarini ochib ko'rdingiz. Kirish huquqingiz bor, lekin bu amal uchun vazifa yo'q. Uchinchi holat: notanish kompaniyaning saytida zaiflik ko'rdingiz, "yaxshilik qilaman" deb chuqurroq tekshirdingiz va namuna sifatida bir necha mijoz yozuvini saqlab oldingiz.

Uchalasida ham texnik bilim bir xil, farq faqat ruxsat va uning chegarasida. Bu dars chegarani qonun matni bo'yicha chizadi. Huquqiy faktlar AppSec kursining 9 va 96-darslaridan olingan: u yerda matnlar lex.uz'ning 2026-yilgi joriy tahriridan o'qilgan. Qonun o'zgaradi, shuning uchun real ishda amaldagi tahrirni va yurist fikrini oling. Bu dars yuridik maslahat emas.

## Asosiy g'oya

### Markaziy belgi: "ruxsatsiz"

Jinoyat kodeksining XX1 bobi "Axborot texnologiyalari sohasidagi jinoyatlar" 278-1 dan 278-9 gacha moddalarni o'z ichiga oladi. Pentesterga eng yaqin moddalarda hal qiluvchi so'z bitta: qonunga xilof, ya'ni ruxsatsiz. Ruxsatni tizim egasi beradi. XX1 bobda izoh ham, halol niyatli tadqiqotchi uchun istisno ham yo'q. "Men himoya uchun qildim", "hech narsani buzmadim" degan gaplar matnda javobgarlikdan ozod qiladigan shart sifatida yozilmagan.

Amaliy natija uch savolga tushadi:

1. **Kim ruxsat berdi?** Tizim egasi yoki uning vakolatli vakili, yozma shaklda.
2. **Nimaga ruxsat berdi?** Aniq nishonlar, amallar va muddat.
3. **Men shu chegarada turibmanmi?** Har amaldan oldin javob berasiz.

### Moddalar jadvali

Keyingi darslardagi "Ta'lim maqsadida" bloklari shu jadvaldagi raqam va sarlavhalarga tayanadi. Jarimalar bazaviy hisoblash miqdorida (BHM) berilgan; BHM qiymati kodeksning o'zida emas va u vaqt o'tishi bilan o'zgaradi.

| Modda | Sarlavha va mazmun | Muhim shart | Asosiy sanksiya (1-qism) |
|---|---|---|---|
| Jinoyat kodeksi 278-1 | Axborotlashtirish qoidalarini buzish: himoya choralarisiz tizim yaratish va ishlatish, ruxsatli foydalanishda qoidani buzish | Ko'p miqdorda zarar yoki jiddiy ziyon | 50 BHM gacha jarima yoki 1 yilgacha axloq tuzatish ishlari |
| Jinoyat kodeksi 278-2 | Kompyuter axborotidan ruxsatsiz foydalanish | Axborot yo'q qilinishi, to'sib qo'yilishi, modifikatsiyalanishi, nusxalanishi yoki qo'lga kiritilishi, yoki tizim va tarmoq ishi buzilishi | 100 BHM gacha jarima, yoki 3 yilgacha muayyan huquqdan mahrum qilish, yoki 1 yilgacha axloq tuzatish ishlari |
| Jinoyat kodeksi 278-3 | Maxsus vositalarni tayyorlash va tarqatish: ruxsatsiz foydalanish uchun dasturiy yoki apparat vositalar | O'tkazish maqsadida tayyorlash yoki o'tkazish va tarqatish | 200 BHM gacha jarima yoki 1 yilgacha axloq tuzatish ishlari |
| Jinoyat kodeksi 278-4 | Kompyuter axborotini modifikatsiyalashtirish: o'zgartirish, shikast yetkazish, o'chirish, yolg'on axborot kiritish | Ko'p miqdorda zarar yoki jiddiy ziyon | 100 BHM gacha jarima yoki 2 yilgacha axloq tuzatish, ozodlikni cheklash yoki ozodlikdan mahrum qilish |
| Jinoyat kodeksi 278-5 | Kompyuter sabotaji: uskunani qasddan ishdan chiqarish, tizimni buzish | Qasd | 300-400 BHM jarima (3 yilgacha huquqdan mahrum qilib) yoki 2 yilgacha ozodlikni cheklash yoxud ozodlikdan mahrum qilish |
| Jinoyat kodeksi 278-6 | Zarar keltiruvchi dasturlar: yaratish, o'zgartirish, qasddan ishlatish, tarqatish | Ruxsatsiz yo'q qilish, to'sish, o'zgartirish, nusxalash yoki qo'lga kiritish maqsadi | 100-300 BHM jarima yoki 2 yilgacha ozodlikni cheklash yoxud ozodlikdan mahrum qilish |
| Jinoyat kodeksi 278-7 | Telekommunikatsiya tarmog'idan ruxsatsiz foydalanish: himoyani chetlab o'tib xalqaro trafik o'tkazish | Shu maqsad va vositalar | 100-300 BHM jarima yoki 1-3 yil ozodlikni cheklash yoxud 3 yilgacha ozodlikdan mahrum qilish |

Har moddada og'irroq 2-qismlar bor (masalan 278-2 da guruh, takroran yoki xizmat mavqeyidan foydalanish: 100-300 BHM jarimadan 3 yilgacha ozodlikdan mahrum qilishgacha). 278-8 va 278-9 kripto-aktivlar va mayningga oid; pentestga bevosita tegishli emas.

### Ma'muriy moddalar

| Modda | Mazmun | Jarima |
|---|---|---|
| Ma'muriy kodeks 155-1 | Tizimga ruxsati bor shaxs foydalanish qoidalarini buzib axborot yo'q qilinishi, to'sib qo'yilishi, modifikatsiyalanishi yoki uskuna ishi buzilishiga sabab bo'lsa | Fuqarolarga 5-7, mansabdorlarga 7-10 BHM |
| Ma'muriy kodeks 155-2 | Jinoyat belgilarisiz telekommunikatsiya tarmog'idan ruxsatsiz foydalanish | Vosita musodarasi bilan fuqarolarga 10-20, mansabdorlarga 20-50 BHM |

"Jinoyat bo'lmasa, demak mumkin" degan xulosa shuning uchun noto'g'ri.

### Shaxsga doir ma'lumot

O'RQ-547 ning 4-moddasiga ko'ra muayyan jismoniy shaxsga taalluqli yoki uni identifikatsiya qilish imkonini beradigan axborot shaxsga doir ma'lumotdir. Pentestda ular ko'p uchraydi: xodimlar ro'yxati (OSINT), mijozlar bazasi, loglar. 10 va 19-moddalar faqat zarur va yetarli hajmni talab qiladi.

| Modda | Mazmun | Sanksiya |
|---|---|---|
| Ma'muriy kodeks 46-2 | Shaxsga doir ma'lumotni qonunga xilof yig'ish, saqlash, ishlatish, uzatish va h.k. | Fuqarolarga 7 BHM, mansabdorlarga 50 BHM |
| Jinoyat kodeksi 141-2 | Xuddi shu huquqbuzarlik ma'muriy jazo qo'llanilgandan keyin sodir etilsa | 1-qism: 100-150 BHM jarima yoki 3 yilgacha muayyan huquqdan mahrum qilish yoxud 2 yilgacha axloq tuzatish ishlari |

### Kursdagi amallar va moddalar

Quyidagi moslashtirish kursning o'qishi, qonun matnining o'zi emas. Real holatda kvalifikatsiya zarar, niyat va boshqa belgilarga bog'liq.

| Amal | Ko'riladigan modda |
|---|---|
| Ruxsatsiz skan, enumeratsiya, login urinishi, web va API sinovi, cloud yoki AD so'rovi | 278-2 (Kompyuter axborotidan ruxsatsiz foydalanish) |
| Ma'lumot yoki holatni o'zgartirish: yozuv, akkaunt, konfiguratsiya | 278-4 (Kompyuter axborotini modifikatsiyalashtirish) |
| Tizim ishini buzish: agressiv skan, lockout keltiradigan urinishlar, yuklama | 278-5 (Kompyuter sabotaji) |
| Ruxsatsiz kirish vositasini tayyorlash yoki tarqatish | 278-3 (Maxsus vositalarni tayyorlash va tarqatish) |
| Shaxsga doir ma'lumot bilan ishlash (OSINT, dalil) | 46-2 va 141-2; batafsil 8-darsda |

## Chuqurroq: ruxsat xati va O'RQ-764

### Ruxsat xati (Permission to Test)

PTES pre-engagement bo'limi Permission to Test hujjatini pentestning eng muhim hujjatlaridan biri deb ko'rsatadi: unda doira yoziladi, mijoz tester faoliyatidan xabardorligini imzo bilan tasdiqlaydi, sinov tizim beqarorligiga olib kelishi mumkinligi va tester ehtiyot choralarini ko'rishi aytiladi. Imzo qo'yilmaguncha sinov boshlanmaydi. NIST SP 800-115 ning huquqiy mulohazalar bo'limi yuristlarni, ayniqsa intruziv testlarda, jalb qilishni, javobgarlikni cheklash bandlari va maxfiylik kelishuvini, shuningdek xodimlarning shaxsga doir ma'lumoti masalasini oldindan hal qilishni tavsiya qiladi.

Xatda kamida quyidagilar bo'lsin:

```text
RUXSAT XATI (namuna tuzilmasi, yuridik shablon emas)
1. Tomonlar: tizim egasi (mijoz) va ijrochi; imzolovchining lavozimi va vakolati
2. Nishonlar: domenlar, IP bloklar, ilovalar, cloud akkauntlar; exclude ro'yxati
3. Amallar: ruxsat etilgan va taqiqlangan (masalan DoS, ijtimoiy muhandislik)
4. Muddat: boshlanish va tugash sanasi, soatlar
5. Manbalar: testerning IP manzillari va o'quv akkauntlari
6. Aloqa: texnik va favqulodda kontaktlar, to'xtatish tartibi
7. Ma'lumot: dalil qanday saqlanadi, qachon yo'q qilinadi
8. Uchinchi tomonlar: kimning alohida ruxsati olingan
9. Oshkor qilish: natijani kim va qachon ko'ra oladi
10. Imzo va sana
```

Muhim nozikliklar:

- **Egalik tekshiriladi.** PTES "Validate Ranges" bandi nishon haqiqatan mijozniki ekanini hujumdan oldin tekshirishni talab qiladi: WHOIS, ASN va DNS yozuvlari (12-dars).
- **Uchinchi tomon.** Mijoz provayder nomidan ruxsat bera olmaydi. Hosting, CDN, SaaS, cloud uchun alohida ruxsat yoki provayderning e'lon qilgan sinov qoidalari kerak.
- **Vakolat.** Imzolovchi shartnoma imzolash huquqiga ega bo'lishi kerak. Dasturchining chatdagi "ha"si bunday huquq emas.
- **Ichki xodim.** O'z kompaniyangizda ham vazifa va yozma topshiriq chegara bo'ladi (155-1 aynan ruxsati bor shaxsga qaratilgan).

### O'RQ-764 ning pentestga tegadigan moddalari

"Kiberxavfsizlik to'g'risida"gi qonun (15.04.2022, 17.07.2022 dan kuchda) jazo turlarini belgilamaydi, lekin jarayonni belgilaydi:

- **11-modda:** vakolatli organ Davlat xavfsizlik xizmati.
- **16-modda:** kiberxavfsizlik subyektlari ruxsatsiz kirishning oldini oladi va aniqlaydi, hodisalar va kiberjinoyatlar haqida vakolatli organni xabardor qiladi, raqamli izlarni saqlaydi. Shuning uchun pentest paytida haqiqiy hujum izi topilsa, bu darhol mijozga aytiladigan hodisa.
- **24-modda:** aniqlangan zaifliklar va tahdidlar haqidagi axborot himoya choralari ko'rilgandan keyin subyektning ruxsati bilan oshkor qilinishi mumkin; undan faqat bartaraf etish va qonunga xilof harakatlarning oldini olish uchun foydalaniladi.
- **31-modda:** muhim axborot infratuzilmasi (bank-moliya, energetika, transport, sog'liqni saqlash va boshqa sohalar) obyektlarini baholash vakolatli organ ruxsati bilan, ixtisoslashtirilgan tashkilotlar jalb etilgan holda o'tadi.
- **37-modda:** qonunni buzganlar belgilangan tartibda javobgar.

Avtopark MChJ yuk tashish kompaniyasi: transport sohasidagi tizim muhim infratuzilma toifasiga kirishi mumkin. Buni mijozdan yozma so'raysiz, o'zingiz taxmin qilmaysiz.

## Misol: xatdan qarorga

Ruxsat xati matn, lekin har amaldan oldin u "ha yoki yo'q" qaroriga aylanadi. Laboratoriyada xatdagi band engagement obyektiga ko'chiriladi. Bu blok faqat qarorni hisoblaydi, hech qanday paket yubormaydi.

```pt run
const lab = pt.lab({ engagement: {
  client: "Avtopark MChJ", tester: "Siz",
  scope: { include: ["avtopark.test", "*.avtopark.test", "198.51.100.0/24"], exclude: ["mail.avtopark.test"] },
  window: { start: "2026-03-02 09:00", end: "2026-03-06 18:00" },
  allow: ["osint", "dns", "discovery", "scan"],
} });
pt.table(["www.avtopark.test", "mail.avtopark.test", "cdn.avtopark.test", "db01.srv.avtopark.test", "203.0.113.200"]
  .map((t) => {
    const s = lab.eng.inScope(t);
    return { nishon: t, qaror: s.ok ? "xatda bor" : "xatda yo'q" };
  }));
console.log(lab.eng.inScope("cdn.avtopark.test").reason);
```

```text
 nishon                 | qaror
------------------------+------------
 www.avtopark.test      | xatda bor
 mail.avtopark.test     | xatda yo'q
 cdn.avtopark.test      | xatda yo'q
 db01.srv.avtopark.test | xatda bor
 203.0.113.200          | xatda yo'q
cdn.avtopark.test -> 203.0.113.120 uchinchi tomonga tegishli (CDN (uchinchi tomon)); mijozning nomi bo'lsa ham, uni sinash uchun egasining ruxsati kerak
```

E'tibor bering: `db01.srv.avtopark.test` wildcard'ga mos keladi, garchi ichki server bo'lsa ham. Model nomni tekshiradi, sizning niyatingizni emas. Xatda "faqat tashqi perimetr" deyilgan bo'lsa, buni exclude yoki aniq ro'yxat bilan yozish kerak: keng wildcard keyingi bahsning manbai.

### Dalildagi ma'lumot

Ruxsat bor bo'lsa ham, ortiqcha ma'lumotni nusxalash kerak emas. `pt.report.redact` dalil matnidagi taniqli formatlarni yashiradi.

```pt run
const evidence = "Haydovchi Dilshod, tel +998 90 123 45 67, a.karimov@avtopark.test, davlat raqami 01 A 123 BC, password=Parol2026! 10.20.20.30";
console.log(pt.report.redact(evidence));
```

```text
Haydovchi Dilshod, tel +998 ** *** ** **, a***@avtopark.test, davlat raqami 01 A 123 BC, password=[YASHIRILDI] 10.20.x.x
```

Telefon, email, parol va ichki manzil yashirildi, lekin ism va davlat raqami qoldi. Avtomatik redaksiya yordamchi, javobgarlik emas: matnni ko'z bilan tekshiring, eng yaxshisi real yozuvni dalilga umuman olmang, natijaning sanog'i va shaklini yozing.

### Mashq: ruxsat xatini tekshirish

Xatni qabul qilishdan oldin uni tekshiradigan funksiya yozing. Qoidalar `task` matnidagi tartibda.

```pt run
type Letter = {
  signedBy: string;
  signerOwnsSystems: boolean;
  targets: string[];
  from?: string;
  to?: string;
  contacts: string[];
  thirdParties: { name: string; consent: boolean }[];
  critical: boolean;
  stateApproval?: boolean;
};

function letterProblems(letter: Letter): string[] {
  // TODO: hozir faqat imzo tekshiriladi
  const out: string[] = [];
  if (!letter.signedBy) out.push("imzo");
  return out;
}

console.log(letterProblems({
  signedBy: "Aziz Karimov", signerOwnsSystems: true, targets: ["198.51.100.0/24"],
  from: "2026-03-02", to: "2026-03-06", contacts: ["Aziz Karimov"],
  thirdParties: [{ name: "status-saas", consent: false }], critical: false,
}));
```

```pt test
const base = () => ({
  signedBy: "Aziz Karimov", signerOwnsSystems: true, targets: ["198.51.100.0/24"],
  from: "2026-03-02", to: "2026-03-06", contacts: ["Aziz Karimov", "Malika Ergasheva"],
  thirdParties: [] as { name: string; consent: boolean }[], critical: false,
});
check("to'liq xatda kamchilik yo'q", () => letterProblems(base()).length === 0);
check("egasi bo'lmagan imzolovchi", () => letterProblems({ ...base(), signerOwnsSystems: false }).join() === "egalik");
check("teskari muddat rad etiladi", () => letterProblems({ ...base(), from: "2026-03-09" }).join() === "muddat");
check("ruxsatsiz uchinchi tomon nomi bilan", () => letterProblems({ ...base(), thirdParties: [{ name: "cdn", consent: false }, { name: "saas", consent: true }] }).join() === "uchinchi-tomon:cdn");
check("muhim infratuzilmada vakolatli organ kerak", () => letterProblems({ ...base(), critical: true }).join() === "vakolatli-organ");
check("tartib: doira, muddat, aloqa", () => letterProblems({ ...base(), targets: [], to: undefined, contacts: [] }).join() === "doira,muddat,aloqa");
```

## Qachon qo'llamaslik kerak

**Ruxsat yo'q yoki noaniq bo'lsa, faol amal yo'q.** "Ochiq turibdi", "faqat bitta so'rov", "bug bounty bormi deb tekshirdim" degan vajlar chegarani kengaytirmaydi. Dasturning e'lon qilingan shartlari ruxsat bo'lib xizmat qiladi, lekin faqat o'z doirasida (kursning o'qishi).

**Og'zaki yoki eski ruxsatga tayanmang.** Muddati o'tgan xat, boshqa loyihaning xati yoki "o'tgan yili ham sinagandik" yangi ruxsat emas.

**Xat hamma narsani oqlamaydi.** Ruxsat berilgan skan ham production'ni yiqitsa, shartnoma buzilishi va jiddiy zarar masalasi chiqadi. Xat sizni ehtiyotkorlikdan ozod qilmaydi.

**Qonunni o'zingiz talqin qilib yopmang.** Chegara holatlar (masalan, umumiy kirishdagi ma'lumotni yig'ish) bo'yicha sud amaliyoti bu kursda tekshirilmagan. Shubha bo'lsa, yuristga yozma savol bering va javob kelguncha to'xtang.

## Himoyachi nuqtai nazaridan

Tizim egasi ham o'z zimmasidagini bajaradi. 278-1 himoya choralarisiz tizim yaratish va ishlatishni (zarar bo'lsa) alohida jinoyat deb belgilaydi, ya'ni qonun faqat hujumchiga qaratilmagan. Amalda:

- ruxsat xatlari reyestrini yuriting: kim, qachon, qaysi doiraga ruxsat bergan;
- testerning manba manzillarini SOC'ga oldindan bering, shunda ruxsatli skan bilan hujum ajratiladi;
- tashqi tadqiqotchi uchun xabar yo'li (`security.txt`, mas'ul manzil) ochiq bo'lsin;
- hodisa aniqlansa, 16-modda bo'yicha xabar va raqamli izlarni saqlash jarayonini ishga tushiring;
- pentest dalillari (skrinshot, dump) ham himoya qilinadigan ma'lumot: kirish cheklangan, muddati belgilangan.

## Xulosa

- Qonuniy chegara "ruxsatsiz" so'zidan o'tadi: ruxsatni tizim egasi yozma beradi, XX1 bobda halol tadqiqotchi uchun istisno yo'q.
- Kursdagi moslashtirish: o'qish va sinov 278-2, o'zgartirish 278-4, buzish 278-5, vosita 278-3, shaxsga doir ma'lumot 46-2 va 141-2.
- Ruxsat xati nishon, amal, muddat, kontakt, ma'lumot qoidasi va uchinchi tomon ruxsatlarini yozadi; imzosiz boshlanmaydi.
- Muhim axborot infratuzilmasi baholashi vakolatli organ ruxsati bilan (31-modda); zaiflikni oshkor qilish subyekt ruxsati bilan (24-modda).
- Dalil minimal: ko'chirmasdan isbotlang. Keyingi dars xatdagi bandlarni scope va rules of engagement darajasida ishchi qoidaga aylantiradi.
