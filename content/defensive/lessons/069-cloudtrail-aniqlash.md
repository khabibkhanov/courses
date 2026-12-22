---
n: 69
slug: cloudtrail-aniqlash
title: "Cloud hujumlarini aniqlash: CloudTrail bilan identity va API tahlili"
summary: "Sizgan cloud kalitini CloudTrail'dan aniqlash: kalit profili, AccessDenied to'lqini, identity va log o'zgartiruvchi amallar, region konteksti. GuardDuty nimani ko'radi va nimani ko'rmaydi, kalitni cheklashning to'g'ri tartibi."
duration: 55
sources:
  - id: aws-cloudtrail-events
    note: "Yozuv maydonlari: eventTime, eventName, awsRegion, sourceIPAddress, userAgent, errorCode, requestParameters, userIdentity"
  - id: attack-t1078-004
    note: "T1078.004 Cloud Accounts va uzoq yashaydigan qo'shimcha credential yaratish"
  - id: aws-guardduty
    note: "IAM finding turlari: AnomalousBehavior, CloudTrailLoggingDisabled, InstanceCredentialExfiltration; anomaliya turlari management event'larga tayanadi"
  - id: attack-t1098
    note: "T1098 Account Manipulation: kirishni saqlash uchun akkaunt va credential o'zgartirish"
  - id: aws-compromised-key
    note: "Buzilgan access key: deactivate qilish, Event history'da kalit bo'yicha qidirish"
  - id: aws-revoke-sessions
    note: "Rolning eski vaqtinchalik credential'larini bekor qilish"
  - id: aws-exposed-key-blog
    note: "kalit almashtirilgandan keyin ham vaqtinchalik hisob ma'lumotlari ishlashi mumkinligi"
quiz:
  - q: "CI kaliti odatda bitta ofis IP'sidan `PutObject` va `GetObject` chaqiradi. Bugun boshqa IP'dan `ListUsers` va `ListSecrets` keldi, ko'pi `AccessDenied`. Eng to'g'ri baho?"
    options:
      - "Rad etilgan chaqiruvlar zararsiz: ruxsat tizimi ishlagan va hech qanday ma'lumot olinmagan"
      - "Ruxsat paypaslash belgisi: egasi bilan tekshirib, kalitni cheklashga darhol tayyorlanish"
      - "CI pipeline yangi ruxsat so'rayapti: kalitga `ListUsers` va `ListSecrets` huquqini qo'shish kerak"
      - "`ListUsers` va `ListSecrets` o'qish amallari: ma'lumotni o'zgartirmaydi, oylik hisobotga yozish yetadi"
    answer: 1
    explain: "Rad javobi muvaffaqiyatsizlikni ko'rsatadi, niyatni yo'qotmaydi: kimdir bu kalit bilan nima qila olishini sinayapti, ba'zi chaqiruvlar o'tgan bo'lishi ham mumkin."
  - q: "Begona manzildan `CreateAccessKey` chaqirildi, `requestParameters.userName` boshqa foydalanuvchi. Sizgan CI kalitini o'chirish yetarlimi?"
    options:
      - "Ha: yangi kalit eski kalitdan olingan, shuning uchun eskisi o'chirilsa yangisi ham bekor bo'ladi"
      - "Ha, agar CI foydalanuvchisining konsol paroli ham almashtirilsa va MFA yoqilsa"
      - "Yo'q: yangi kalit alohida, u ham cheklanadi va boshqa identity o'zgarishlari tekshiriladi"
      - "Yo'q: bitta kalitni o'chirish befoyda, butun cloud akkauntni darhol yopish va qayta ochish kerak"
    answer: 2
    explain: "T1098 va T1078.004 aynan shuni tasvirlaydi: hujumchi qo'shimcha credential yaratib kirishni saqlaydi. Birinchi kalitni o'chirish yangisiga ta'sir qilmaydi."
  - q: "IAM user access key `Inactive` qilindi. Qaysi holat hali ochiq qolishi mumkin?"
    options:
      - "Shu kalit bilan `GetSessionToken` orqali oldin olingan va muddati tugamagan vaqtinchalik credential"
      - "Shu uzoq muddatli kalit bilan imzolangan yangi API so'rovlari yana bir muddat qabul qilinadi"
      - "Foydalanuvchining konsol paroli kalit bilan birga `Inactive` bo'ladi va jamoa kira olmay qoladi"
      - "Hech qanday holat: `Inactive` kalit va undan chiqqan hamma narsa bir zumda ishlamay qoladi"
    answer: 0
    explain: "AWS hujjatiga ko'ra GetSessionToken yoki GetFederationToken bergan vaqtinchalik credential kalit o'chirilgandan keyin ham ishlaydi. Ularni IAM user'ga deny policy bilan bloklash kerak."
  - q: "GuardDuty yoqilgan, S3 himoya rejasi yo'q. Hujumchi begona manzildan ko'p `GetObject` chaqirdi. Nimani kutish to'g'ri?"
    options:
      - "`Exfiltration:IAMUser/AnomalousBehavior` albatta chiqadi, chunki begona manzildan o'qish anomaliya"
      - "Albatta finding chiqadi: GuardDuty CloudTrail'ni o'qiydi, demak har bir S3 obyekt o'qilishini ko'radi"
      - "Kafolat yo'q: bu anomaliya turi management amallarini ko'radi, S3 obyekt o'qish esa data event"
      - "`UnauthorizedAccess:IAMUser/InstanceCredentialExfiltration.OutsideAWS` chiqadi, chunki manzil tashqi"
    answer: 2
    explain: "Finding turi management (control plane) amallarini ko'radi. Data event'lar trail'da alohida yoqiladi, ularni kuzatish uchun tegishli himoya rejasi yoki o'z qoidangiz kerak."
  - q: "Profil 2 kunlik tarix asosida qurilgan. Yangi oyda CI yangi runner IP'siga ko'chdi va `unusual` hammasini belgiladi. Nima qilish to'g'ri?"
    options:
      - "Shovqin bergan `unusual` qoidasini o'chirib, faqat `AccessDenied` sanog'ini qoldirish"
      - "Har yangi IP'dan birinchi muvaffaqiyatli chaqiruvdan so'ng uni avtomatik profilga qo'shish"
      - "Profilni 2 kunlik holida qoldirib, shu CI kalitining hamma chetlanishini past darajaga tushirish"
      - "O'zgarishni CI egasi va change yozuvi bilan tasdiqlab, yangi IP bilan profilni yangilash"
    answer: 3
    explain: "Profil eskiradi, yangilanishi nazorat ostida bo'lishi kerak. Avtomatik qo'shish hujumchi manzilini ham odatiyga aylantiradi."
  - q: "`sourceIPAddress` o'rnida xizmat DNS nomi turibdi. Parser nima qilishi kerak?"
    options:
      - "Yozuvni tashlab yuborish, chunki IP'siz hodisani geo va profil mantig'i baholay olmaydi"
      - "Matn kelishini qabul qilib, yozuvni geo va IP profilidan tashqarida alohida ko'rsatish"
      - "Qiymatni `0.0.0.0` ga almashtirib, qolgan IP manzillar bilan bir xil profil mantig'idan o'tkazish"
      - "Yozuvni hujum deb belgilash, chunki haqiqiy chaqiruvchi manzili yashirilgan bo'ladi"
    answer: 1
    explain: "AWS xizmati sizning nomingizdan chaqirganda shunday bo'lishi mumkin. Yozuv yo'qolmasligi kerak, lekin IP sifatida ham talqin qilinmaydi."
task:
  title: "Kalit bo'yicha hukm"
  lang: ts
  prompt: |
    `keyVerdict(events, knownIps)` funksiyasini yozing. `events` - bitta kalitning CloudTrail yozuvlari, `knownIps` - shu kalitning odatiy manzillari. Faqat `knownIps` da **yo'q** manzildan kelgan yozuvlarga qarang:

    - `kritik`: ular orasida `errorCode`siz identity yoki log o'zgartiruvchi amal bor (`CreateAccessKey`, `CreateUser`, `AttachUserPolicy`, `PutUserPolicy`, `CreateLoginProfile`, `StopLogging`, `DeleteTrail`);
    - `yuqori`: `AccessDenied` kamida 4 ta;
    - `kuzatuv`: bunday manzildan boshqa chaqiruv bor;
    - `oddiy`: begona manzil yo'q.
  starter: |
    type Ev = { src?: string; data: Record<string, any> };

    // Boshlang'ich kod: faqat rad javoblarini sanaydi, manzilni ham, amal turini ham ko'rmaydi.
    export function keyVerdict(events: Ev[], knownIps: string[]): string {
      return events.filter((e) => e.data.errorCode === "AccessDenied").length >= 4 ? "yuqori" : "oddiy";
    }

    const d = soc.day({ date: "2026-03-03", scenarios: ["cloud-key"] });
    const key = d.of("cloudtrail").filter((e) => e.data.userIdentity && (e.data.userIdentity as any).userName === "ci-deployer");
    console.log(keyVerdict(key, ["198.51.100.2"]));
  solution: |
    type Ev = { src?: string; data: Record<string, any> };

    const SENSITIVE = ["CreateAccessKey", "CreateUser", "AttachUserPolicy", "PutUserPolicy", "CreateLoginProfile", "StopLogging", "DeleteTrail"];

    export function keyVerdict(events: Ev[], knownIps: string[]): string {
      const odd = events.filter((e) => !knownIps.includes(String(e.src)));
      if (!odd.length) return "oddiy";
      if (odd.some((e) => !e.data.errorCode && SENSITIVE.includes(e.data.eventName))) return "kritik";
      return odd.filter((e) => e.data.errorCode === "AccessDenied").length >= 4 ? "yuqori" : "kuzatuv";
    }

    const d = soc.day({ date: "2026-03-03", scenarios: ["cloud-key"] });
    const key = d.of("cloudtrail").filter((e) => e.data.userIdentity && (e.data.userIdentity as any).userName === "ci-deployer");
    console.log(keyVerdict(key, ["198.51.100.2"]));
  solutionNotes: |
    - Avval kontekst (begona manzil), keyin amal: odatiy manzildan kalit yaratish o'zgarish jarayoni bilan tekshiriladi, bu funksiya uni ko'tarmaydi (ko'r nuqta).
    - Muvaffaqiyatsiz o'zgartirish urinishi `kritik` emas, lekin `kuzatuv` yoki `yuqori` bo'lib qoladi.
    - Ro'yxat to'liq emas: real muhitda IAM, STS, CloudTrail va KMS amallari bo'yicha kengaytiriladi.
    - Hujumchi ofis tarmog'i ichidan ishlasa manzil filtri uni ko'rmaydi, shuning uchun identity o'zgarishlari alohida ham kuzatiladi.
  checklist:
    - "Faqat begona manzil yozuvlari baholanadi"
    - "errorCode bor o'zgartirish kritik emas"
    - "4 va undan ko'p AccessDenied yuqori"
    - "Odatiy manzilda natija oddiy"
---

## Muammo

Soat 21:00 da CI kaliti bilan chaqiruvlar boshlandi. Kalit to'g'ri, ruxsatlari bor, akkaunt o'sha. 18-darsda CloudTrail yozuvi nimani ko'rsatishini ko'rdik va bitta kalitning ikki xil xulqini ajratdik. Endi savol qarorga yaqinroq: qaysi belgi alert bo'ladi, qaysi biri hodisa, qaysi amalni birinchi to'xtatamiz va nimani ko'rmay qolyapmiz?

Cloud hujumining farqi tezlikda: bitta yaroqli kalit bilan daqiqalar ichida ro'yxat olinadi, yangi credential yaratiladi va ma'lumot o'qiladi. Server yo'q, ajratib qo'yadigan port yo'q, faqat identity.

## Asosiy g'oya

### To'rt signal oilasi

MITRE T1078.004 buzilgan cloud akkauntdan foydalanishni, T1098 esa kirishni saqlash uchun akkauntni o'zgartirishni (jumladan qo'shimcha credential) tasvirlaydi. Aniqlash to'rt oilaga bo'linadi:

| Oila | Nima qidiriladi | Kuchi va zaifligi |
|---|---|---|
| Kontekst | yangi manzil, region, `userAgent`, vaqt | keng ko'radi, o'zgarishda shovqin beradi |
| Ruxsat paypaslash | qisqa vaqtda ko'p `AccessDenied` | sodda va aniq, ehtiyotkor chaqiruvchini ko'rmaydi |
| Identity o'zgarishi | yangi kalit, foydalanuvchi, policy | yuqori ahamiyat, kam hodisa |
| Kuzatuvni susaytirish | log yozishni to'xtatish (T1685.002) | har doim ko'rilsin |

Eng foydali qoidalar ikki oilani birlashtiradi: begona kontekst **va** identity o'zgarishi yolg'iz har biridan aniqroq.

### Qoida qanday ko'rinadi

Qoidani mahsulotdan mustaqil yozing, so'ng SIEM tiliga o'giring. Uch misol:

- `eventName` `StopLogging`, `DeleteTrail` yoki `PutEventSelectors`: har doim alert, ruxsat etilgan o'zgarish oynasi bilan solishtiriladi.
- `CreateAccessKey` yoki `CreateLoginProfile`, `requestParameters.userName` chaqiruvchidan farqli: yuqori ustuvorlik, chunki o'zi uchun emas, boshqa identity uchun kirish yaratilyapti.
- Bir kalitdan 5 daqiqada kamida 4 ta `AccessDenied` va unauthorized turidagi xato: o'rta ustuvorlik, begona manzil qo'shilsa yuqori. Chegara o'quv qiymati, o'z tarixingizda o'lchang.

Har qoida yozuvida kalit egasi, begona qiymat va keyingi qadam turishi kerak, aks holda navbatchi uni qayta yig'adi.

### Profil: odatiylik ma'lumotdan olinadi

Har kalit uchun manzillar, regionlar, amallar va `userAgent` to'plami tarixdan yig'iladi. Yangi qiymat alert emas, chetlanish belgisi. Profil uchta savolga javob talab qiladi: tarix qancha kunlik, u davrda hujum bo'lgan-bo'lmagan va kim uni yangilaydi (29-darsdagi baseline muammosi). `userAgent` mijoz tomonidan yoziladi, shuning uchun uni yordamchi belgi deb oling.

### Region konteksti

`awsRegion` kompaniya ishlatmaydigan regionni ko'rsatsa, bu arzon va kuchli signal. Lekin ehtiyot bo'ling: ayrim global xizmatlarning yozuvlari kutilmagan regionda chiqadi. Masalan STS'ning global endpoint'iga so'rov yozuvi `us-east-1` ga, regional endpoint'ga so'rov esa o'sha regionga yoziladi. Shuning uchun trail barcha regionlarni qamrashi kerak (multi-region), aks holda ishlatilmaydigan region eng ko'rinmas joy bo'ladi.

## Chuqurroq: GuardDuty, ketma-ketlik va cheklash

### Tayyor aniqlash va uning chegarasi

Amazon GuardDuty CloudTrail va boshqa manbalardan finding chiqaradi. IAM turlariga misollar:

| Finding turi | Nimani anglatadi |
|---|---|
| `Discovery:IAMUser/AnomalousBehavior` | ro'yxat va tavsif amallari g'ayrioddiy (past daraja) |
| `Persistence:IAMUser/AnomalousBehavior` | kirishni saqlash amallari, masalan `CreateAccessKey` |
| `Stealth:IAMUser/CloudTrailLoggingDisabled` | CloudTrail yozishi o'chirilgan |
| `UnauthorizedAccess:IAMUser/InstanceCredentialExfiltration.OutsideAWS` | EC2 roli credential'i tashqi manzildan ishlatilgan |

Bu signallar qimmatli, lekin sehrli emas. Anomaliya turlari asosan management amallarini ko'radi: `Exfiltration:IAMUser/AnomalousBehavior` tavsifi control plane amallari haqida. Obyektlarni o'qish (`GetObject`) data event, uni yozish alohida yoqiladi (18-dars) va tegishli himoya rejasi yoki o'z qoidangiz kerak. Finding darajasini ham o'z kontekstingizga moslang: past darajali discovery finding prod kalitida birinchi soatdagi eng muhim xabar bo'lishi mumkin.

### Ketma-ketlikni o'qish

Yakka chaqiruv emas, tartib hikoya qiladi: "men kimman" (`GetCallerIdentity`), ro'yxatlar, rad etishlar, yangi credential, ma'lumot o'qish. Tergovda `sourceIPAddress` va `userIdentity.accessKeyId` bo'yicha vaqt tartibida hamma yozuv tortiladi, keyin yangi yaratilgan credential bo'yicha alohida qidiriladi. Zanjirni faqat bitta kalitda tugatmang: rol olingan bo'lsa (`AssumeRole`), keyingi yozuvlar `ASIA` bilan boshlanadigan vaqtinchalik kalit ostida ko'rinadi.

### Rol va vaqtinchalik kalit

Yaxshi qurilgan muhitda uzoq muddatli kalit kam, rol sessiyasi ko'p bo'ladi. Aniqlash mantig'i ham shunga moslashadi: `userIdentity.type` `AssumedRole` bo'lganda kalit identifikatori har sessiyada yangi, shuning uchun profilni kalit bo'yicha emas, rol ARN'i va sessiya nomi bo'yicha quring. Aks holda har yangi sessiya "noma'lum identity" bo'lib chiqadi va qoida ishlatib bo'lmaydigan darajada shovqinli bo'ladi. Aksincha, rol bo'yicha juda keng profil bitta rolni ishlatadigan o'nlab ish ichida begona sessiyani yashiradi.

EC2 roli uchun berilgan credential instansiyadan tashqarida ishlatilishi alohida kuchli signal: u faqat shu server uchun yaratilgan. GuardDuty buning uchun `InstanceCredentialExfiltration` turlarini beradi. Lambda funksiyasi va ECS task credential'lari uchun `ResourceCredentialExfiltration` turlari bor.

### Tergov qamrovi

Alert tasdiqlansa, qidiruv bitta kalitda to'xtamaydi. Javob yozilishi kerak bo'lgan savollar:

1. Kalitning birinchi begona ishlatilishi qachon? Alert vaqti emas, undan oldingi haftalarni ham qidiring.
2. Shu manba IP boshqa identity bilan ham chaqirganmi?
3. Kalit yoki sessiya orqali nima yaratildi: kalit, foydalanuvchi, rol, policy, compute resurs?
4. Qaysi regionlarda resurs paydo bo'ldi? Ishlatilmaydigan regionlarni ham tekshiring.
5. Qaysi ma'lumot o'qildi, va buni isbotlaydigan log bormi?
6. Kalit qayerdan sizgan: kod ombori, CI logi, noutbuk, muhit o'zgaruvchisi? Bu savolsiz yangi kalit ham xuddi shunday sizadi.

Oxirgi savol ko'pincha CloudTrail'dan javob olmaydi: CI tizimi, kod ombori va endpoint loglari kerak bo'ladi.

### Cheklash tartibi

Cheklash oldidan uchta savol: kalitni kim ishlatadi (CI to'xtaydimi), almashtirish kaliti bormi, dalil saqlandimi. Keyin:

```bash
aws iam list-access-keys --user-name ci-deployer
aws iam get-access-key-last-used --access-key-id AKIAIOSFODNN7EXAMPLE
aws cloudtrail lookup-events --lookup-attributes AttributeKey=AccessKeyId,AttributeValue=AKIAIOSFODNN7EXAMPLE
aws iam update-access-key --user-name ci-deployer --access-key-id AKIAIOSFODNN7EXAMPLE --status Inactive
```

Avval `Inactive`, o'chirish keyinroq: qaytarib yoqish mumkin va kalit identifikatori tergovda kerak. Yangi yaratilgan kalitlar va foydalanuvchilar alohida cheklanadi. Ikki nozik joy: `GetSessionToken` yoki `GetFederationToken` orqali oldin olingan vaqtinchalik credential kalit o'chirilgandan keyin ham ishlaydi, buning uchun IAM user'ga deny policy qo'yiladi; rol sessiyalari esa rol uchun "Revoke active sessions" bilan bekor qilinadi, bu shu rolning barcha eski sessiyalarini uzadi. `lookup-events` management event tarixiga tayanadi, data event uchun trail yozuvlari kerak. To'liq playbook 92-darsda.

### Kechikish va yo'qotishni hisobga olish

CloudTrail yozuvi amal bilan bir vaqtda qo'lingizda bo'lmaydi: AWS hujjatiga ko'ra yozuv o'rtacha besh daqiqacha kechikib yetkaziladi va bu vaqt kafolatlanmagan, SIEM'ga yig'ish esa yana qo'shadi. Qoida oynasini yozuvning o'z vaqti (`eventTime`) bo'yicha hisoblang, SIEM'ga kelgan vaqt bo'yicha emas. Kech kelgan yozuvlar ham qayta baholanishi uchun rejalashtirilgan qidiruv oldingi oynani biroz qamrab olsin (30-darsdagi kechikish muammosi).

Javob tezligini shu bilan o'lchang: amal bajarilgandan alert chiqquncha necha daqiqa o'tadi? Sinov akkauntida zararsiz amal bajaring, masalan vaqtinchalik tag qo'shing, va zanjirning har bosqichida vaqtni yozib boring. Alert o'n besh daqiqada kelsa, avtomatik cheklashsiz hujumning birinchi bosqichi allaqachon tugagan bo'lishi mumkin. Shu raqam oldini olish nazoratiga sarmoya kiritish uchun eng ishonarli dalil.

### Oldini olish aniqlashni yengillashtiradi

Har cheklov qoidani aniqroq qiladi. Uzoq muddatli kalit o'rniga rol ishlatilsa, "kalit paydo bo'ldi" signalining o'zi g'ayrioddiy bo'ladi. CI roli faqat deploy uchun kerakli amallarni bajara olsa, identity o'zgarishi rad etiladi va rad yozuvi signalga aylanadi. Policy'da manba tarmog'ini cheklash mumkin bo'lgan joyda begona manzildan chaqiruv ishlamaydi. Ishlatilmaydigan regionlarni organization darajasida yopish u yerdagi har urinishni ko'rinadigan qiladi. Bu choralar qoida soni emas, shovqin miqdorini o'zgartiradi: tor muhitda g'ayrioddiy narsa kam va aniq.

Cheklovni yoqishdan oldin tarixdagi haqiqiy chaqiruvlar bilan solishtiring, aks holda ish jarayonini to'xtatib qo'yasiz va jamoa cheklovni aylanib o'tish yo'lini so'raydi.

Har qoida yonida yana bir narsa yozilsin: u ishlaganda kimga qo'ng'iroq qilinadi. Cloud akkauntining egasi topilmaguncha o'tgan har daqiqa chaqiruvchi foydasiga.

## Misol: bitta CI kaliti

> **Ta'lim maqsadida.** Sizgan cloud kaliti bilan qilingan harakatlar bu yerda faqat himoyachi ko'radigan sintetik log sifatida berilgan; ruxsatsiz kirish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Profilni oldingi kundan quramiz va hujum kunini u bilan solishtiramiz.

```soc run
const base = soc.cloud.profile(soc.day({ date: "2026-03-02" }).events);
const d = soc.day({ date: "2026-03-03", scenarios: ["cloud-key"] });
const odd = soc.cloud.unusual(d.events, base);
console.log(`cloudtrail: ${d.of("cloudtrail").length}, profildan chetlanish: ${odd.length}`);
for (const [key, g] of soc.groupBy(odd.map((x) => ({ ip: x.event.src, sabab: x.reasons.join("+") })), ["ip", "sabab"]))
  console.log(`${key}: ${g.length}`);
const hit = d.score(odd.map((x) => x.event.id));
console.log(`precision ${hit.precision}, recall ${hit.recall}`);
```

```text
cloudtrail: 94, profildan chetlanish: 69
203.0.113.50 | ip+agent: 61
203.0.113.50 | ip+api+agent: 8
precision 1, recall 1
```

Modelda chetlanish aynan hujum yozuvlariga to'g'ri keldi. Real tizimda bunday tozalik bo'lmaydi: mobil administrator, yangi runner va dasturning yangi versiyasi ham profildan chiqadi.

Endi rad etish to'lqini va identity o'zgarishlari.

```soc run
const d = soc.day({ date: "2026-03-03", scenarios: ["cloud-key"] });
for (const b of soc.cloud.deniedBursts(d.events))
  console.log(`rad to'lqini: ${b.count} ta, ${soc.time.local(b.start).slice(11)}, ${b.sources.join()}: ${b.apis.join(", ")}`);
const risky = ["CreateAccessKey", "CreateUser", "AttachUserPolicy", "StopLogging"];
for (const e of d.of("cloudtrail").filter((e) => risky.includes(String(e.data.eventName)))) {
  const target = (e.data.requestParameters as { userName?: string } | undefined)?.userName;
  console.log(`${soc.time.local(e.t).slice(11)} ${e.data.eventName} chaqirgan=${e.user} nishon=${target} ip=${e.src}`);
}
console.log(`tinch kunda to'lqin: ${soc.cloud.deniedBursts(soc.day({ date: "2026-03-03" }).events).length}`);
```

```text
rad to'lqini: 5 ta, 21:00:20, 203.0.113.50: ListUsers, DescribeInstances, ListBuckets, ListSecrets, DescribeDBInstances
21:02:00 CreateAccessKey chaqirgan=ci-deployer nishon=zaxira-admin ip=203.0.113.50
tinch kunda to'lqin: 0
```

Bir daqiqadan kam vaqtda besh rad javobi, keyin CI foydalanuvchisi boshqa odam (`zaxira-admin`) uchun kalit yaratgani. CI'da bunday amalning biznes sababi yo'q, shuning uchun bu yerda eskalatsiya uchun profil ham shart emas.

O'qish hajmini ham o'lchaymiz.

```soc run
const d = soc.day({ date: "2026-03-03", scenarios: ["cloud-key"] });
const reads = d.of("cloudtrail").filter((e) => e.data.eventName === "GetObject" && e.src === "203.0.113.50");
const keys = reads.map((e) => (e.data.requestParameters as { bucketName: string; key: string }));
console.log(`${reads.length} ta obyekt, bucket: ${[...new Set(keys.map((k) => k.bucketName))].join()}`);
console.log(`birinchi: ${keys[0].key}, oxirgi: ${keys[keys.length - 1].key}`);
console.log(`davomiyligi: ${Math.round(reads[reads.length - 1].t - reads[0].t)} soniya`);
```

```text
60 ta obyekt, bucket: avtopark-hisobotlar
birinchi: 2026/02/hisobot-0.csv, oxirgi: 2026/02/hisobot-59.csv
davomiyligi: 118 soniya
```

Bu yozuvlar faqat data event yoqilgan bo'lsa bor. Ular bo'lmasa hisobotga "o'qilmagan" emas, "o'qilgani yoki o'qilmagani aniqlab bo'lmaydi" deb yoziladi. Shu farq mijozlarga xabar berish qarorini o'zgartiradi (88-dars).

### Mashq: kalit bo'yicha hukm

Boshlang'ich kod faqat rad javoblarini sanaydi va muvaffaqiyatli kalit yaratishni `kritik` darajaga ko'tarmaydi.

```soc run
type Ev = { src?: string; data: Record<string, any> };

// Boshlang'ich kod: faqat rad javoblarini sanaydi, manzilni ham, amal turini ham ko'rmaydi.
export function keyVerdict(events: Ev[], knownIps: string[]): string {
  return events.filter((e) => e.data.errorCode === "AccessDenied").length >= 4 ? "yuqori" : "oddiy";
}

const d = soc.day({ date: "2026-03-03", scenarios: ["cloud-key"] });
const key = d.of("cloudtrail").filter((e) => e.data.userIdentity && (e.data.userIdentity as any).userName === "ci-deployer");
console.log(keyVerdict(key, ["198.51.100.2"]));
```

```soc test
const ev = (src: string, eventName: string, errorCode?: string) => ({ src, data: { eventName, errorCode } });
const ofis = ["198.51.100.2"];
const bad = "203.0.113.50";
check("ssenariy kaliti kritik", () => keyVerdict(key, ofis) === "kritik");
check("odatiy manzil oddiy", () => keyVerdict([ev(ofis[0], "CreateAccessKey")], ofis) === "oddiy");
check("rad etilgan StopLogging kritik emas", () => keyVerdict([ev(bad, "StopLogging", "AccessDenied")], ofis) === "kuzatuv");
check("to'rt rad javobi yuqori", () => keyVerdict([1, 2, 3, 4].map(() => ev(bad, "ListUsers", "AccessDenied")), ofis) === "yuqori");
check("uch rad javobi kuzatuv", () => keyVerdict([1, 2, 3].map(() => ev(bad, "ListUsers", "AccessDenied")), ofis) === "kuzatuv");
check("begona manzildan policy biriktirish kritik", () => keyVerdict([ev(bad, "AttachUserPolicy")], ofis) === "kritik");
```

## Qachon qo'llamaslik kerak

- **Faqat IP bo'yicha qaror qilmang.** VPN, mobil tarmoq va yangi CI runner qonuniy; hujumchi esa oddiy manzildan ham ishlashi mumkin.
- **`AccessDenied` sanog'ini yagona qoida qilmang.** Ruxsatlarini biladigan hujumchi deyarli rad olmaydi.
- **Avtomatik kalit o'chirishni ko'r-ko'rona yoqmang.** Prod CI to'xtashi hodisaning o'zidan qimmat bo'lishi mumkin; avtomatika uchun ro'yxat va qaytarish yo'li kerak (93-dars).
- **GuardDuty jim turganini "hammasi joyida" deb o'qimang.** Qaysi manba va himoya rejasi yoqilganini tekshiring.
- **Data event'ni hamma bucket'ga o'ylamasdan yoqmang:** hajm va narx katta, maxfiylik ham bor. Avval qimmatli ma'lumot turgan joylardan boshlang (21-dars).

## Amalda nima qilish kerak

1. Barcha regionlarni qamraydigan trail, boshqa akkauntda saqlash va log yaxlitligi tekshiruvi.
2. Uchta yuqori ustuvor alert: log yozishni to'xtatish, begona manzildan identity o'zgarishi, root ishlatilishi.
3. Har xizmat kaliti uchun egasi, odatiy manzili va almashtirish muddati yozilgan ro'yxat; uzoq kalit o'rniga vaqtinchalik rol.
4. Cheklash buyruqlari va huquqlarini oldindan tayyorlang, yiliga kamida bir marta sinang.
5. Har alert yonida: kalit egasi, begona qiymat, rad soni, oxirgi identity o'zgarishlari.

## Xulosa

- Cloud'da hujum yuzasi identity: kalit, rol va sessiya.
- Profil, rad to'lqini, identity o'zgarishi va log o'chirish to'rt asosiy signal oilasi.
- GuardDuty foydali, lekin management amallariga tayanadi; o'qish uchun data event kerak.
- Cheklashda yangi yaratilgan credential va oldin olingan vaqtinchalik sessiyalar unutilmaydi.
- Keyingi dars hujumdan oldingi qatlamga o'tadi: noto'g'ri sozlamani topish va xavfsiz tuzatish.
