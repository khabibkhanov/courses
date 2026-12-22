---
n: 58
slug: ad-acl
title: "AD obyekt ruxsatlari: ACL, ACE va delegatsiya qilingan boshqaruv"
summary: "AD obyektining security descriptor'i: owner, DACL, SACL, ACE tartibi, xavfli huquqlar (GenericAll, WriteDacl, AddMember, parol reset, replikatsiya), delegatsiya qilingan boshqaruv va AdminSDHolder. Laboratoriyada xavfli ACE'lar auditi, ta'sirsiz tasdiqlash, DC hodisalari va ruxsatni hisoblaydigan funksiya."
duration: 60
sources:
  - id: ms-acl
    note: "DACL va SACL, ACE, ruxsat tekshiruvi va ACE'larning afzal tartibi"
  - id: ms-adts
    note: "Katalog obyektlari ruxsatlari, extended right (control access) va ularning GUID'lari"
  - id: ms-adminsdholder
    note: "AdminSDHolder va SDProp: 60 daqiqalik davr, PDC Emulator, himoyalangan akkaunt va guruhlar, inheritance o'chirilishi"
  - id: ms-event-4724
    note: "4724 hodisasi: maydonlari va qachon yoziladi"
  - id: ms-event-5136
    note: "5136 hodisasi: maydonlari va qachon yoziladi"
quiz:
  - q: "DACL'da oddiy (explicit) allow ACE va meros (inherited) deny ACE bir foydalanuvchiga bir xil huquq uchun yozilgan. Kanonik tartibda natija nima?"
    options:
      - "Explicit allow yutadi: u merosdan oldin turadi"
      - "Deny yutadi: deny ACE allow'dan ustun"
      - "Ikkalasi bekor bo'ladi va ruxsat berilmaydi"
      - "ACE yozilgan sana yangirog'i ustun keladi"
    answer: 0
    explain: "Kanonik tartib: avval explicit ACE'lar (ular ichida deny, keyin allow), keyin meros ACE'lar. Shuning uchun \"deny har doim ustun\" degan qoida noto'g'ri: meros deny explicit allow'dan keyin tekshiriladi."
  - q: "`IT Helpdesk` guruhida `Server Admins` ustidan `GenericAll` bor. Bu nega jiddiy?"
    options:
      - "Helpdesk guruh nomi va tavsifini o'zgartira oladi, huquqlarga ta'siri yo'q"
      - "Helpdesk guruh a'zolarining parol hash'larini o'qiy oladi, a'zolikni esa emas"
      - "Ular o'zini guruhga qo'shib, uning barcha huquqlarini olishi mumkin"
      - "Bu meros huquq bo'lsa ahamiyatsiz: `GenericAll` to'g'ridan yozilganda xavfli"
    answer: 2
    explain: "`GenericAll` obyekt ustidan to'liq nazorat, jumladan `member` atributini yozish. Guruhga a'zo bo'lish guruhning huquqlarini beradi. Meros yoki explicit bo'lishi xavfni kamaytirmaydi."
  - q: "Domen obyektida `DS-Replication-Get-Changes-All` huquqi `svc_sql` da. Auditor nima qiladi?"
    options:
      - "E'tibor bermaydi: bu o'qish huquqi, `svc_sql` katalogda hech narsa o'zgartira olmaydi"
      - "`svc_sql` akkauntini darhol o'zi o'chiradi va domen bo'yicha replikatsiyani to'xtatadi"
      - "Akkaunt parolining uzunligini tekshiradi: parol kuchli bo'lsa, topilma yozilmaydi"
      - "Kritik topilma: bu huquq akkaunt sirlarini so'rashga imkon beradi (DCSync)"
    answer: 3
    explain: "Bu extended right katalogning maxfiy ma'lumotlarini replikatsiya orqali olishga ruxsat beradi (DCSync). Tuzatish: ACE'ni olib tashlash va nega berilganini aniqlash. Auditor o'zi o'chirmaydi: o'zgarish egasi bilan rejalashtiriladi."
  - q: "Administrator `Domain Admins` a'zosiga OU darajasida berilgan delegatsiya qo'llanmayotganini aytyapti. Eng ehtimolli sabab?"
    options:
      - "GPO buzilgan: delegatsiya ruxsatlari GPO orqali tarqaladi va OU'ga yetib bormaydi"
      - "Himoyalangan akkauntda inheritance o'chiq, SDProp ruxsatlarni AdminSDHolder'dan qaytaradi"
      - "Kerberos ticket eskirgan: delegatsiya huquqi foydalanuvchi qayta logon qilguncha ko'rinmaydi"
      - "OU darajasidagi ACE foydalanuvchi obyektlariga meros bo'lmaydi, u har biriga yoziladi"
    answer: 1
    explain: "Himoyalangan guruh a'zolari AdminSDHolder andozasini oladi va meros ulanmaydi. Qo'lda qilingan o'zgarish ham SDProp tomonidan qaytariladi. Shuning uchun AdminSDHolder'ning o'zidagi ortiqcha ACE barcha himoyalangan obyektlarga tarqaladi."
  - q: "`member` atributiga yozish hodisasini ko'rish uchun nima kerak?"
    options:
      - "Hech narsa: atributga har qanday yozish DC'da sukut bo'yicha qayd etiladi"
      - "`4624` kuzatuvi: a'zolik o'zgarishi logon hodisasining maydonlarida ko'rinadi"
      - "DC oldidagi firewall logi: unda LDAP modify so'rovining atributi ko'rinadi"
      - "Directory Service Changes audit'i va mos SACL; natija `5136` da ko'rinadi"
    answer: 3
    explain: "5136 faqat obyektda mos SACL bo'lsa va subkategoriya yoqilgan bo'lsa yoziladi. Imtiyozli guruhlarga a'zo qo'shish alohida 4728/4732/4756 bilan ham ko'rinadi."
task:
  title: "ACL bo'yicha huquqni hisoblash"
  prompt: |
    `allowed(aces, principals, right)` funksiyasini yozing. Har ACE: `principal`, `type` (`allow`/`deny`), `right`, `inherited`. `principals` - foydalanuvchi va uning barcha guruhlari. ACE'lar ro'yxatda istalgan tartibda keladi.

    1. Faqat `principals` dagi va `right` yoki `GenericAll` huquqli ACE'lar ahamiyatli.
    2. Kanonik tartibda birinchi mos ACE hal qiladi: explicit deny, explicit allow, inherited deny, inherited allow.
    3. Mos ACE bo'lmasa ruxsat yo'q.
  lang: ts
  starter: |
    type Ace = { principal: string; type: "allow" | "deny"; right: string; inherited: boolean };

    function allowed(aces: Ace[], principals: string[], right: string): boolean {
      // TODO: deny va meros tartibi hisobga olinmagan
      return aces.some((a) => a.type === "allow" && principals.includes(a.principal) && a.right === right);
    }

    console.log(allowed([{ principal: "IT Helpdesk", type: "allow", right: "AddMember", inherited: false }], ["a.karimov", "IT Helpdesk"], "AddMember"));
  solution: |
    type Ace = { principal: string; type: "allow" | "deny"; right: string; inherited: boolean };

    function allowed(aces: Ace[], principals: string[], right: string): boolean {
      const rank = (a: Ace) => (a.inherited ? 2 : 0) + (a.type === "deny" ? 0 : 1);
      const hit = aces
        .filter((a) => principals.includes(a.principal) && (a.right === right || a.right === "GenericAll"))
        .sort((a, b) => rank(a) - rank(b))[0];
      return hit ? hit.type === "allow" : false;
    }

    console.log(allowed([{ principal: "IT Helpdesk", type: "allow", right: "AddMember", inherited: false }], ["a.karimov", "IT Helpdesk"], "AddMember"));
  solutionNotes: |
    - Rank bitta son: meros 2 qo'shadi, allow 1 qo'shadi; eng kichigi birinchi tekshiriladi.
    - `GenericAll` boshqa huquqlarni qamraydi, shuning uchun filtrda alohida hisobga olinadi.
    - Model soddalashtirilgan: real tekshiruv access mask bitlarini ACE bo'ylab yig'adi va meros darajalarini (ota, bobo) ham tartiblaydi.
  checklist:
    - "explicit allow meros deny'dan ustun"
    - "explicit deny explicit allow'dan ustun"
    - "boshqa principalning ACE'si hisoblanmaydi"
    - "ACE bo'lmasa ruxsat yo'q"
---

## Muammo

Avtopark administratori aytadi: "Domain Admins'da faqat ikki kishi bor, qolganlar oddiy foydalanuvchilar." Bu gap to'g'ri bo'lishi va domen baribir xavf ostida bo'lishi mumkin. AD da huquq faqat guruh a'zoligidan emas, obyektlar ustidagi ruxsatlardan ham keladi: helpdesk parol reset qila oladi, dasturchilar xizmat akkauntining atributlarini yozadi, eski integratsiya akkauntiga "vaqtincha" domen darajasida huquq berilgan. Bunday huquqlar guruhlar ro'yxatida ko'rinmaydi.

Tipik xato: faqat imtiyozli guruhlar a'zolarini sanab, obyekt ACL'larini tekshirmaslik. Ikkinchisi: huquq borligini "isbotlash" uchun parolni haqiqatan almashtirish, ya'ni production'ni o'zgartirish.

## Asosiy g'oya

Har AD obyektining **security descriptor**'i bor. U to'rt qismdan iborat: **owner** (egasi), asosiy guruh, **DACL** (kimga nima ruxsat yoki taqiq) va **SACL** (qaysi amallar audit qilinadi). DACL va SACL - ACE'lar ro'yxati.

**ACE** (access control entry) ichida: turi (allow, deny yoki audit), kimga (SID), qaysi huquqlar (access mask), ixtiyoriy obyekt turi GUID'i (qaysi atribut yoki extended right) va meros bayroqlari. **Extended right** (control access right) oddiy o'qish-yozishga kirmaydigan maxsus amalni bildiradi: masalan joriy parolni bilmasdan yangisini o'rnatish (`User-Force-Change-Password`, `00299570-246d-11d0-a768-00aa006e0529`) yoki katalogni replikatsiya qilish (`DS-Replication-Get-Changes-All`, `1131f6ad-9c07-11d1-f79f-00c04fc2dcd2`).

Obyekt egasi DACL'da yozilmagan bo'lsa ham ruxsatlarni o'qish va o'zgartirish imkoniga ega bo'ladi, shuning uchun owner ham audit qilinadi.

### Audit uchun xavfli huquqlar

| Huquq | Nimani beradi |
|---|---|
| `GenericAll` | obyekt ustidan to'liq nazorat |
| `GenericWrite` | ko'p atributlarni yozish |
| `WriteDacl` | ruxsatlarni o'zgartirib, o'ziga istalgan huquq berish |
| `WriteOwner` | egalikni olib, keyin DACL'ni o'zgartirish |
| `AddMember` (`member` yozish) | guruhga a'zo qo'shish |
| Parol reset extended right | akkaunt parolini almashtirish |
| Replikatsiya huquqlari | barcha akkaunt sirlarini so'rash (DCSync) |
| LAPS atributini o'qish | kompyuterning lokal administrator paroli |

Umumiy mantiq: huquq obyektni **o'zgartirishga** olib borsa, u obyektning imtiyozini meros qiladi. Guruhni boshqargan uning huquqlarini, kompyuterni boshqargan undagi sessiyalarni, GPO'ni boshqargan u qo'llanadigan kompyuterlarni boshqaradi.

## Chuqurroq: tartib, delegatsiya va AdminSDHolder

### ACE tartibi

Ruxsat tekshiruvi DACL'dagi ACE'larni tartib bilan o'qiydi. Microsoft'ning afzal (kanonik) tartibi: avval obyektga bevosita yozilgan (explicit) ACE'lar, ular ichida deny, keyin allow; so'ng meros ACE'lar, ota obyektdan keladigani bobonikidan oldin, har darajada yana deny, keyin allow. Shu sabab "deny har doim ustun" degan qoida noto'g'ri. DACL umuman bo'lmasa (null DACL) hamma uchun to'liq ruxsat, bo'sh DACL esa hech kimga ruxsat bermaydi: ikkovi teskari holat.

### Delegatsiya qilingan boshqaruv

Kundalik ishlar uchun butun domen huquqi berish shart emas. OU darajasida tor huquq delegatsiya qilinadi: "IT Helpdesk `OU=Users` ichidagi oddiy foydalanuvchilarning parolini reset qiladi". Boshqaruv nuqtai nazaridan bu to'g'ri naqsh. Xato ikkita joyda bo'ladi: delegatsiya juda keng berilgan (`GenericAll` butun OU'ga) yoki imtiyozli obyektlar oddiy OU'da turibdi. Laboratoriyada helpdesk xizmat akkaunti `svc_backup` parolini reset qila oladi, `svc_backup` esa Backup Operators a'zosi. Ikki kichik qaror birga katta yo'lga aylanadi.

### AdminSDHolder va SDProp

Domain Admins, Enterprise Admins, Schema Admins, Administrators, Backup Operators, Account Operators, Server Operators, `krbtgt`, `Administrator` va boshqa himoyalangan akkaunt va guruhlar ruxsatlari alohida andoza - `CN=AdminSDHolder,CN=System,DC=...` obyektidan olinadi. PDC Emulator DC'sidagi **SDProp** jarayoni standart bo'yicha har 60 daqiqada ularning DACL'ini andozaga qaytaradi va meros o'chiriladi. Ikki oqibat:

- himoyalangan obyektga qo'lda qo'shilgan ACE bir soatdan keyin yo'qoladi, administrator "nega sozlama saqlanmaydi" deb hayron bo'ladi;
- AdminSDHolder'ning o'zidagi ortiqcha ACE barcha himoyalangan obyektlarga qayta-qayta yoziladi. Shuning uchun AdminSDHolder DACL'i alohida audit bandidir.

Guruhdan chiqarilgan akkauntda meros avtomatik tiklanmasligi mumkin va `adminCount` belgisi qolishi mumkin: inventarda bunday "yetim" obyektlarni tekshiring.

### ACL o'qishda uchraydigan chalkashliklar

Uchta farqni yodda tuting. Birinchisi: ACE obyekt turi GUID'i bilan cheklangan bo'lishi mumkin, masalan faqat `member` atributini yozish yoki faqat bitta extended right. GUID'ni o'qimay "yozish huquqi bor" degan xulosa huquqni kattalashtirib yuboradi. Ikkinchisi: meros bayroqlari ACE qaysi bola obyektlarga (faqat foydalanuvchilarga, faqat kompyuterlarga) tushishini belgilaydi. OU'dagi bitta ACE yuzlab obyektga tarqaladi, lekin hammasiga emas. Uchinchisi: huquq guruhga berilgan bo'lsa, uni ichma-ich a'zolik orqali kimlar olishini hisoblash kerak. Faqat ACE'da yozilgan nomni sanash yetmaydi (55-darsdagi matching rule shu yerda ham kerak).

Real muhitda ACE soni yuz minglab bo'lishi mumkin, shuning uchun qo'lda o'qish emas, saralash ishlaydi: avval Tier 0 obyektlar (domen ildizi, AdminSDHolder, imtiyozli guruhlar, DC'lar), keyin ularni boshqaradigan obyektlar, keyin qolgani. Har bosqichda savol bir xil: shu huquqni kim oladi va u kutilgan shaxsmi?

### Bilvosita boshqaruv manbalari

ACL'dan tashqari yana uch joy huquq beradi va ularni ACL auditi bilan birga ko'rish kerak. **Lokal administratorlik**: guruh GPO yoki qo'lda kompyuterning `Administrators` ro'yxatiga qo'shilgan bo'lsa, bu katalog ACL'ida ko'rinmaydi. **O'rnatilgan operator guruhlari**: Backup Operators a'zosi fayl ruxsatlarini chetlab o'qiy oladigan imtiyozga ega, shuning uchun laboratoriyada bu guruh Tier 0 hisoblanadi. **GPO**: GPO'ni tahrirlash huquqi u bog'langan OU'dagi kompyuterlarni boshqarish demak, laboratoriyada `Developers` guruhi `Workstation Baseline` GPO'sining egaligini ola oladi, ya'ni ish stollariga sozlama yetkazish yo'li dasturchilar qo'lida.

### Tekshiruv savollari

Har kutilmagan huquq uchun beshta savolga javob yig'ing: kim berdi va qachon (o'zgarish tizimidagi zayavka bormi), nega berilgan, hozir ishlatilyaptimi (hodisalar), yo'qotilsa nima sinadi va kim tasdiqlaydi. Javobi yo'q huquq ko'pincha tugagan loyiha yoki migratsiyaning qoldig'i. Bunday qoldiqlar eng arzon tuzatiladigan, lekin eng uzoq yashaydigan xavf, chunki hech kim ularni o'ziniki deb hisoblamaydi.

## Misol: xavfli ACE'lar auditi

> **Ta'lim maqsadida.** AD obyekt ruxsatlarini yig'ish va ta'sirsiz tekshirish faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda buni egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish 278-2 (Kompyuter axborotidan ruxsatsiz foydalanish), katalogni o'zgartirish esa 278-4 (Kompyuter axborotini modifikatsiyalashtirish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Laboratoriyada `lab.ad.graph()` obyektlar orasidagi bog'lanishlarni beradi. Avval a'zolik va sessiyalarni chiqarib, faqat boshqaruv huquqlarini ko'ramiz.

```pt run
const lab = pt.lab();
const g = lab.ad.graph();
const acl = g.edges.filter((e: any) => !["MemberOf", "HasSession", "AdminTo", "GpoAppliesTo", "IsDomainController", "BackupRights", "AllowedToDelegate", "AllowedToAct"].includes(e.rel));
pt.table(acl.map((e: any) => ({ kim: e.from, huquq: e.rel, nishon: e.to })));
```

```text
 kim                | huquq               | nishon
--------------------+---------------------+----------------------
 IT Helpdesk        | ForceChangePassword | svc_backup
 IT Helpdesk        | GenericAll          | Server Admins
 Workstation Admins | ReadLAPSPassword    | WS-102$
 Developers         | GenericWrite        | svc_web
 Developers         | WriteOwner          | Workstation Baseline
 Finance            | AddMember           | Finance
 svc_sql            | DCSync              | corp.avtopark.test
 Domain Admins      | GenericAll          | corp.avtopark.test
```

Har qatorga savol qo'ying: bu huquq nega kerak, egasi kim, qachon tekshirilgan? `svc_sql` ning domen ustidagi `DCSync` huquqi hisobot bazasi xizmati uchun izohsiz: bu kritik. `Domain Admins` ning `GenericAll` huquqi esa kutilgan holat. `Finance` guruhi o'ziga a'zo qo'sha oladi: a'zolik nazorati buzilgan.

Topilmani **o'zgartirmasdan** tasdiqlaymiz. `verifyEdge` modelda hech narsani yozmaydi, faqat huquq konfiguratsiyada borligini ko'rsatadi va himoyachi logida qanday iz qolishini beradi.

```pt run
const lab = pt.lab();
for (const e of [{ from: "IT Helpdesk", rel: "ForceChangePassword", to: "svc_backup" }, { from: "svc_sql", rel: "DCSync", to: "corp.avtopark.test" }]) {
  const r = lab.ad.verifyEdge(e);
  console.log(r.confirmed ? "tasdiqlandi:" : "yo'q:", e.from, e.rel, e.to);
  for (const ev of r.events) console.log("  log", ev.data.eventId, "AccessMask", ev.data.AccessMask, String(ev.data.ObjectName).split(",")[0]);
}
```

```text
tasdiqlandi: IT Helpdesk ForceChangePassword svc_backup
  log 4662 AccessMask 0x20000 CN=svc_backup
tasdiqlandi: svc_sql DCSync corp.avtopark.test
  log 4662 AccessMask 0x100 DC=corp
```

Model `ForceChangePassword` uchun obyekt ruxsatini o'qish (`READ_CONTROL`, `0x20000`) hodisasini, replikatsiya huquqi uchun esa control access (`0x100`) hodisasini yozadi. Ikkinchisining `Properties` maydonida replikatsiya GUID'lari bor va DC bo'lmagan subyekt bu GUID'larni ishlatsa, bu kuchli signal. Real muhitda bu yozuvlar faqat mos SACL bo'lsagina paydo bo'ladi.

Endi huquqdan foydalanish himoyachi ko'zida qanday ko'rinishini ko'rsatamiz: model ichida guruhga a'zo qo'shib, darhol qaytaramiz. Bu faqat o'quv hodisasi yaratish uchun.

```pt run
const lab = pt.lab();
const c = lab.ad.simulateChange({ actor: "a.karimov", group: "Server Admins", member: "s.tursunov" });
for (const ev of c.events) console.log(ev.data.eventId, ev.data.SubjectUserName, "->", ev.data.TargetUserName ?? ev.data.AttributeLDAPDisplayName);
c.undo();
```

```text
4728 a.karimov -> Server Admins
5136 a.karimov -> member
```

`4728` global guruhga a'zo qo'shilganini, `5136` esa `member` atributi yozilganini bildiradi. Real engagement'da bunday o'zgarish faqat mijoz yozma ruxsat bergan test obyektida qilinadi va natija darhol qaytariladi; aksar hollarda ruxsat o'qishning o'zi yetarli dalil.

### Topilmani hisobotda yozish

`IT Helpdesk` holati uchun yozuv shunday bo'ladi. Topilma: helpdesk guruhi `Server Admins` guruhi ustidan to'liq nazoratga ega. Dalil: obyektning DACL'idagi allow ACE, principal SID'i va huquq; o'qilgan sana. Ta'sir: helpdesk'ning har bir a'zosi o'zini server administratorlari guruhiga qo'sha oladi va `FS01` ustida administrator bo'ladi; `FS01` da esa imtiyozli sessiyalar ochiladi. Tavsiya: ACE'ni olib tashlash; agar helpdesk guruh tarkibini boshqarishi shart bo'lsa, faqat kerakli, imtiyozsiz guruhlarga `member` yozish huquqini berish. Retest: ACL qayta o'qiladi, graf yo'li yopilgani tekshiriladi.

Ta'sir zanjirining har bo'g'ini ko'rsatilgani muhim: mijoz "bu shunchaki guruh" deb o'ylamaydi. Shu bilan birga zanjirning ishlatilmagani, faqat konfiguratsiyadan hisoblangani ochiq aytiladi.

### Mashq: ACL bo'yicha huquq

ACE ro'yxati va foydalanuvchining guruhlari berilgan. Huquq bor-yo'qligini kanonik tartib bo'yicha hisoblang.

```pt run
type Ace = { principal: string; type: "allow" | "deny"; right: string; inherited: boolean };

function allowed(aces: Ace[], principals: string[], right: string): boolean {
  // TODO: deny va meros tartibi hisobga olinmagan
  return aces.some((a) => a.type === "allow" && principals.includes(a.principal) && a.right === right);
}

console.log(allowed([{ principal: "IT Helpdesk", type: "allow", right: "AddMember", inherited: false }], ["a.karimov", "IT Helpdesk"], "AddMember"));
```

```pt test
const A = (principal: string, type: any, right: string, inherited = false) => ({ principal, type, right, inherited });
const me = ["u", "G"];
check("explicit deny ustun", () => !allowed([A("G", "allow", "AddMember"), A("u", "deny", "AddMember")], me, "AddMember"));
check("explicit allow meros deny'dan ustun", () => allowed([A("u", "deny", "AddMember", true), A("G", "allow", "AddMember")], me, "AddMember"));
check("meros deny meros allow'dan ustun", () => !allowed([A("G", "allow", "AddMember", true), A("u", "deny", "AddMember", true)], me, "AddMember"));
check("GenericAll qamraydi", () => allowed([A("G", "allow", "GenericAll")], me, "WriteDacl"));
check("begona principal hisoblanmaydi", () => !allowed([A("Boshqa", "allow", "AddMember")], me, "AddMember"));
check("bo'sh ro'yxat", () => !allowed([], me, "AddMember"));
```

### Davriy solishtirish

Bir martalik audit tez eskiradi, chunki ACL har o'zgarish bilan siljiydi. Amaliy yo'l: tozalangan holatni etalon (baseline) sifatida saqlash va har hafta joriy holat bilan solishtirish. Farqlar ro'yxati kichik bo'ladi va har birining egasi aniq so'raladi. Etalonga faqat Tier 0 obyektlarining DACL'i va owner'i, imtiyozli guruhlarning barcha (ichma-ich) a'zolari, replikatsiya huquqiga ega principallar va AdminSDHolder kirsa, boshlash uchun yetarli. Solishtirish natijasi ticket tizimidagi o'zgarishlar bilan bog'lansa, izohsiz o'zgarish darhol ko'rinadi.

## Qachon qo'llamaslik kerak

**Huquqni ishlatib ko'rmang.** Parol reset xizmatni to'xtatadi, a'zo qo'shish audit izini va xavfni yaratadi. ACE'ning o'zi dalil; faol sinov faqat ajratilgan test obyektida va yozma ruxsat bilan.

**ACE'ni ko'rgan zahoti olib tashlamang.** U backup, monitoring yoki sinxronizatsiya dasturiga kerak bo'lishi mumkin. Avval egasini va foydalanilayotganini hodisalar bilan tekshiring, keyin o'zgartiring va orqaga qaytish yo'lini yozing.

**Sanashni natija deb olmang.** Minglab ACE bor; ahamiyatlisi - kutilmagan kimga, qaysi qimmatli obyektga, qaysi o'zgartirish huquqi berilgani.

**Model chegarasi.** Laboratoriyada meros va deny ACE yo'q, obyekt GUID'lari soddalashtirilgan. Real audit ularni ham hisoblaydi.

## Himoyachi nuqtai nazaridan

Kuzatuv ro'yxati: `5136` (`member`, `nTSecurityDescriptor`, `servicePrincipalName` o'zgarishi), `4662` (replikatsiya GUID'lari DC bo'lmagan subyektdan), `4724` (parol reset urinishi kutilmagan subyektdan), `4728`, `4732`, `4756` (guruhga a'zo). Domen ildizi, AdminSDHolder, imtiyozli guruhlar va xizmat akkauntlarida SACL bo'lmasa, bu hodisalarning bir qismi umuman yozilmaydi: SACL'ni tekshirish tuzatish rejasining birinchi bandi.

Tuzatishlar: ortiqcha ACE'larni olib tashlash, delegatsiyani tor va guruh orqali berish, imtiyozli obyektlarni alohida OU va tier'ga ajratish (62-dars), ACL'larni davriy solishtirib o'zgarishlarni topish.

## Xulosa

- Huquq faqat guruh a'zoligidan emas, obyekt ACL'idan ham keladi.
- Obyektni o'zgartirish huquqi uning imtiyozini meros qiladi.
- Kanonik tartib: explicit deny va allow, keyin meros; "deny har doim yutadi" emas.
- AdminSDHolder va SDProp himoyalangan obyektlarni 60 daqiqada qayta yozadi; andozadagi ACE alohida tekshiriladi.
- Tasdiqlash o'zgartirishsiz; aniqlash `5136`, `4662`, `4724` va guruh hodisalariga tayanadi.
- Keyingi dars bu bog'lanishlarni graf qilib, yo'llarni topadi.
