---
n: 61
slug: delegatsiya
title: "Delegatsiya turlari va xavflari"
summary: "Kerberos delegatsiyasi nega kerak (frontend backendga foydalanuvchi nomidan kiradi) va uning uch turi: unconstrained, constrained (protocol transition bilan yoki usiz) va resource-based constrained. Har turning konfiguratsiya belgisi, ta'siri, izi (`4738`, `4742`, `5136`, `4769`) va tuzatishi. Laboratoriyada delegatsiya inventari, uni `userAccountControl` bitlari bilan topish va mustahkamlashdan keyin qayta tekshirish."
duration: 55
sources:
  - id: ms-kcd
    note: "Constrained delegation, S4U2Proxy, resource-based constrained delegation va uning protocol transition farqi; constrained delegation'ni sozlash uchun talab qilinadigan huquq"
  - id: ms-kile
    note: "Microsoft Kerberos kengaytmalari spetsifikatsiyasi: akkaunt sozlamalariga bog'liq KDC xatti-harakati"
  - id: ms-protected-users
    note: "Protected Users a'zosi uchun unconstrained va constrained delegatsiya yo'q; TGT 240 daqiqa; service va computer akkauntlarni qo'shmaslik ogohlantirishi"
  - id: ms-event-4738
    note: "4738 hodisasi: maydonlari va qachon yoziladi"
  - id: ms-event-4742
    note: "4742 hodisasi: maydonlari va qachon yoziladi"
quiz:
  - q: "Fayl serverida (`FS01$`) unconstrained delegation yoqilgan. Eng to'g'ri xavf tavsifi qaysi?"
    options:
      - "Server faqat o'z xizmatlariga foydalanuvchi nomidan murojaat qila oladi"
      - "Server faqat ro'yxatda ko'rsatilgan xizmatlarga foydalanuvchi nomidan kiradi"
      - "Server egallansa, ulanganlar TGT'si bilan istalgan xizmatga kirish mumkin"
      - "Delegatsiya NTLM bilan ulanganlarga ta'sir qiladi, Kerberos TGT'si DC'da qoladi"
    answer: 2
    explain: "Unconstrained delegation'da foydalanuvchining forward qilingan TGT'si xizmat xotirasida qoladi. Cheklov yo'q, shuning uchun u eng keng turdagi delegatsiya. Ro'yxatli cheklov constrained delegation'da bo'ladi."
  - q: "Resource-based constrained delegation (RBCD) da ruxsat qayerda yoziladi?"
    options:
      - "Domen obyektining atributida, ro'yxat barcha xizmatlar uchun umumiy bo'ladi"
      - "Frontend xizmat akkauntining `msDS-AllowedToDelegateTo` atributida"
      - "KDC'ning har bir DC'da alohida saqlanadigan konfiguratsiya faylida"
      - "Backend obyektining `msDS-AllowedToActOnBehalfOfOtherIdentity` atributida"
    answer: 3
    explain: "Classic constrained delegation'da ro'yxat frontendda, RBCD'da resursning o'zida. Shuning uchun kompyuter obyektiga yozish huquqi RBCD uchun xavfli."
  - q: "`svc_web` akkauntida `TRUSTED_TO_AUTH_FOR_DELEGATION` biti va `msDS-AllowedToDelegateTo` bor. Bu nimani qo'shimcha anglatadi?"
    options:
      - "Protocol transition: Kerberos'siz kirgan foydalanuvchi nomidan ham ticket olinadi"
      - "Delegatsiya vaqtincha o'chirilgan: ro'yxat saqlanadi, lekin KDC uni e'tiborga olmaydi"
      - "Akkaunt Protected Users a'zosi: uning o'z ticket'i boshqalarga delegatsiya qilinmaydi"
      - "Unconstrained delegation: xizmat ro'yxatdan tashqaridagi xizmatlarga ham kira oladi"
    answer: 0
    explain: "Protocol transition bilan akkauntning egallanishi ta'siri kengayadi: hujumchi foydalanuvchidan hech qanday Kerberos isbotini kutishi shart emas. Shu sababli laboratoriya uni high deb baholaydi."
  - q: "Domain Admin akkauntini delegatsiyadan himoya qilishning to'g'ri usuli qaysi?"
    options:
      - "Parolini qisqartirib, tez-tez almashtirish: shunda eski ticket darhol yaroqsiz bo'ladi"
      - "`Account is sensitive and cannot be delegated` yoki sinalgan Protected Users a'zoligi"
      - "Akkauntni barcha serverlarda lokal admin qilish: shunda delegatsiyaga ehtiyoj qolmaydi"
      - "Domenda uning uchun NTLM'ni yoqish: NTLM bilan kirishda TGT serverga yuborilmaydi"
    answer: 1
    explain: "Belgilangan akkaunt ticket'i delegatsiya qilinmaydi. Protected Users a'zoligi ham delegatsiyani to'sadi, lekin boshqa cheklovlar ham qo'yadi, shuning uchun avval sinaladi."
  - q: "Kompyuter akkauntining delegatsiya ro'yxati o'zgardi. Qaysi hodisa buni ko'rsatishi mumkin (tegishli audit yoqilgan bo'lsa)?"
    options:
      - "`4625` yoki `4624`"
      - "`4771` yoki `4768`"
      - "`4742` yoki `5136`"
      - "`4776` yoki `4769`"
    answer: 2
    explain: "`4742` computer akkaunti o'zgarishini, `4738` foydalanuvchi akkaunti o'zgarishini yozadi; atribut yozilishining o'zi `5136` da ko'rinadi (SACL kerak)."
  - q: "RBCD yozuvi `WS-102$` obyektida turibdi. `svc_web` akkauntida delegatsiya o'chirilsa, nima bo'ladi?"
    options:
      - "RBCD yozuvi qoladi: u resursda, alohida tozalanadi"
      - "RBCD yozuvi frontend bilan birga avtomatik o'chadi"
      - "`WS-102$` akkaunti domenda avtomatik o'chirib qo'yiladi"
      - "RBCD o'rniga constrained delegation yozuvi paydo bo'ladi"
    answer: 0
    explain: "RBCD atributi resursda saqlanadi. Frontend akkauntni o'zgartirish resursdagi ruxsatni olib tashlamaydi."
task:
  title: "Delegatsiya turini atributlardan aniqlash"
  prompt: |
    `delegationTypes(o)` funksiyasini yozing. Kirish: `{ uac, delegateTo, allowedToAct, isDc }`. `TRUSTED_FOR_DELEGATION` = `0x80000`, `TRUSTED_TO_AUTH_FOR_DELEGATION` = `0x1000000`. Natija satrlar massivi, shu tartibda: `"unconstrained"` (bit bor va obyekt DC emas), keyin `"constrained"` yoki `"constrained+protocol-transition"` (`delegateTo` bo'sh emas), keyin `"rbcd"` (`allowedToAct` bo'sh emas).
  lang: ts
  starter: |
    type Obj = { uac: number; delegateTo: string[]; allowedToAct: string[]; isDc?: boolean };

    function delegationTypes(o: Obj): string[] {
      // TODO: unconstrained DC uchun hisoblanmaydi; protocol transition alohida bit
      const out: string[] = [];
      if (o.delegateTo.length) out.push("constrained");
      return out;
    }

    console.log(delegationTypes({ uac: 0x1000200, delegateTo: ["cifs/fs01.corp.avtopark.test"], allowedToAct: [] }).join(", "));
  solution: |
    type Obj = { uac: number; delegateTo: string[]; allowedToAct: string[]; isDc?: boolean };

    function delegationTypes(o: Obj): string[] {
      const out: string[] = [];
      if (o.uac & 0x80000 && !o.isDc) out.push("unconstrained");
      if (o.delegateTo.length) out.push(o.uac & 0x1000000 ? "constrained+protocol-transition" : "constrained");
      if (o.allowedToAct.length) out.push("rbcd");
      return out;
    }

    console.log(delegationTypes({ uac: 0x1000200, delegateTo: ["cifs/fs01.corp.avtopark.test"], allowedToAct: [] }).join(", "));
  solutionNotes: |
    - DC'larda `TRUSTED_FOR_DELEGATION` standart holat, shuning uchun ularni topilma deb sanamang.
    - `0x1000000` faqat `delegateTo` bilan ma'no beradi: bitning o'zi ro'yxatsiz xavfni ko'rsatmaydi.
    - RBCD mustaqil tekshiruv: atribut resurs obyektida va frontendning `uac` iga bog'liq emas.
    - Bitlarni `&` bilan tekshiring: `uac` bir nechta bayroqni birga saqlaydi.
  checklist:
    - "DC unconstrained topilmasiga kirmaydi"
    - "protocol transition alohida belgilanadi"
    - "rbcd boshqa turlar bilan birga qaytishi mumkin"
    - "hech narsa bo'lmasa bo'sh massiv"
---

## Muammo

Avtopark MChJ'ning ichki portali (`intranet.corp.avtopark.test`) dispetcher so'rovi bilan fayl serveridagi hujjatni ochishi kerak. Portal o'zining xizmat akkaunti bilan ulansa, fayl serveri hamma foydalanuvchini bir xil, keng huquqli akkaunt deb ko'radi. Bu yomon: kirish nazorati yo'qoladi. Portal foydalanuvchi parolini so'rab saqlasa, undan ham yomon. Kerberos'ning javobi delegatsiya: xizmat foydalanuvchi nomidan, KDC ruxsati bilan, boshqa xizmatga kiradi.

Muammo shundaki, delegatsiya "ishlasin" deb eng keng variantda yoqiladi va unutiladi. Auditda "fayl serveri istalgan xizmatga, istalgan foydalanuvchi nomidan kira oladi" degan sozlama topiladi, ishlab chiquvchi esa bunga ehtiyoj yo'qligini aytadi. Pentester buni hujum bilan emas, atributlar bilan isbotlaydi: kim delegatsiya qila oladi, nimaga, qaysi tur va akkaunt egallansa oqibat nima.

## Asosiy g'oya

### Nega delegatsiya xavfli bo'lishi mumkin

Delegatsiya ishonchni bir xizmatdan boshqasiga ko'chiradi. Oddiy xizmat buzilsa, hujumchi shu xizmat huquqlarini oladi. Delegatsiyali xizmat buzilsa, u **unga kirgan foydalanuvchilarning** huquqlari bilan ham harakat qilishi mumkin. Shuning uchun delegatsiyali akkaunt yoki server ko'pincha o'zi ko'rinadigandan muhimroq aktiv.

### Uch tur

| Tur | Kim ruxsat beradi | Qayerga kira oladi | Konfiguratsiya belgisi |
|---|---|---|---|
| Unconstrained | Server (o'ziga) | Istalgan xizmat | `TRUSTED_FOR_DELEGATION` |
| Constrained | Frontend akkaunti uchun administrator | Faqat ro'yxatdagi SPN'lar | `msDS-AllowedToDelegateTo` |
| Resource-based (RBCD) | Resurs egasi | Shu resurs | `msDS-AllowedToActOnBehalfOfOtherIdentity` |

**Unconstrained delegation** eng eski tur. Foydalanuvchi Kerberos bilan ulanganda uning TGT'si forward qilinib xizmatga boradi va xizmat xotirasida saqlanadi. Cheklov yo'q: server o'sha foydalanuvchi bo'lib istalgan joyga kirishi mumkin. Server egallansa, unda turgan TGT'lar ham egallanadi. Shu sababli zamonaviy muhitda unconstrained delegation a'zo serverlarda deyarli har doim topilma. Domain controller'larda bu bit standart va alohida topilma emas.

**Constrained delegation** ro'yxat beradi: `svc_web` faqat `cifs/fs01.corp.avtopark.test` ga kira oladi. Buning mexanizmi S4U2Proxy: xizmat foydalanuvchiga tegishli service ticket asosida KDC'dan backend xizmatiga yangi ticket oladi. Microsoft hujjatiga ko'ra uni sozlash domen administratori huquqini talab qiladi (rasman `SeEnableDelegationPrivilege`).

**Protocol transition** constrained delegation'ning kengroq varianti (`TRUSTED_TO_AUTH_FOR_DELEGATION` biti). Foydalanuvchi portalga Kerberos bilan emas, masalan parol yoki sertifikat bilan kirgan bo'lsa ham, xizmat uning nomidan o'ziga ticket olib, undan backendga o'ta oladi. Qulay, lekin akkaunt egallansa foydalanuvchining hech qanday Kerberos isboti kerak bo'lmaydi.

**Resource-based constrained delegation** (RBCD) yo'nalishni teskari qiladi: resurs obyektida "kim menga boshqalar nomidan kirishi mumkin" yoziladi. Microsoft hujjati aytadiki, RBCD'da protocol transition biti ishlatilmaydi va KDC uni har doim bit yoqilgandek qabul qiladi.

### Misol bilan: portal so'rovi qanday ketadi

Dispetcher portalga Kerberos bilan kiradi: brauzer `HTTP/intranet.corp.avtopark.test` uchun service ticket oladi. Portal fayl serveridagi hujjatni ochishi kerak. Delegatsiyasiz u `svc_web` nomidan boradi va fayl serveri dispetcherni ko'rmaydi. Constrained delegation bilan portal KDC'ga "menga shu foydalanuvchi nomidan `cifs/fs01` uchun ticket ber" deydi. KDC avval `svc_web` ning ro'yxatida shu SPN borligini va foydalanuvchi delegatsiyadan himoyalanmaganini tekshiradi. Fayl serveri so'rovni dispetcher nomida ko'radi va o'z ACL'ini unga qo'llaydi. Demak delegatsiya kirish nazoratini saqlab qolish vositasi: xavf mexanizmda emas, uning kengligi va uni boshqaradigan akkauntning himoyasida.

## Chuqurroq: baholash, ta'sir va izlar

### Nimani so'rash kerak

Har delegatsiya uchun uch savol:

1. **Kim** delegatsiya qiladi va bu akkauntga kim kira oladi? Akkaunt paroli zaif bo'lsa (60-dars) yoki uni boshqaradigan guruh keng bo'lsa (58-dars), delegatsiya xavfi shunga ko'payadi.
2. **Qayerga**? `cifs/fs01` va `ldap/dc01` orasida farq katta: domain controller xizmatiga delegatsiya Tier 0 ga tegadi (62-dars).
3. **Kimning nomidan**? Imtiyozli akkauntlar delegatsiya qilinmaydigan qilib belgilanganmi?

Nozik nuqta: ro'yxatdagi SPN nomiga qarab xavfni tor deb o'ylamang. Delegatsiyani baholashda nishon **host** ning ahamiyati va uni ishlatadigan **akkaunt** huquqi ham hisobga olinadi.

### Himoya belgilari

- `Account is sensitive and cannot be delegated` (`userAccountControl` ning `NOT_DELEGATED` biti, `0x100000`): akkaunt ticket'i delegatsiya qilinmaydi.
- **Protected Users** a'zosi uchun DC unconstrained va constrained delegatsiyaga yo'l qo'ymaydi; TGT muddati 240 daqiqa; faqat AES. Microsoft service va computer akkauntlarni bu guruhga qo'shmaslikni va Domain Admins'ni sinovsiz qo'shmaslikni ogohlantiradi.
- `ms-DS-MachineAccountQuota` standart qiymati 10: har foydalanuvchi kompyuter akkaunti yaratishi mumkin. Delegatsiya bilan birga bu ortiqcha imkoniyat, shuning uchun 0 qilinadi (64-dars).

### Aniqlash

| Hodisa | Ma'nosi |
|---|---|
| `4738` | Foydalanuvchi akkaunti o'zgardi; `AllowedToDelegateTo` va `userAccountControl` o'zgarishi ko'rinadi |
| `4742` | Kompyuter akkaunti o'zgardi; `AllowedToDelegateTo` maydoni bor |
| `5136` | Katalog obyekti atributi o'zgardi (SACL kerak); RBCD atributi shu yerda ko'rinadi |
| `4769` | Delegatsiya ishlatilganda `Transmitted Services` maydoni to'ldiriladi |

Eng muhim signal konfiguratsiyaning **o'zgarishi**: delegatsiya kamdan-kam o'zgaradi, shuning uchun har o'zgarish tekshirilishi mumkin. Ishlatilish (`4769`) esa normal ham bo'ladi, u odatiy juftliklar (kim kimga) bilan solishtiriladi.

### Turlarni aralashtirib yuborish

Eng ko'p uchraydigan xato: constrained delegation'ni "xavfsiz" deb yopish. U unconstrained'dan torroq, lekin akkaunt egallansa ro'yxatdagi xizmatga istalgan (himoyalanmagan) foydalanuvchi nomidan kirish mumkin. RBCD ham zamonaviyroq, lekin resurs obyektiga yozish huquqi keng bo'lsa, ro'yxatni o'zgartirib bo'ladi. Ikkalasida ham asosiy savol: kim sozlamani va kim frontend akkauntni boshqaradi.

### Topilmani yozish: uch misol

**Unconstrained a'zo server.** Dalil: `FS01$` ning `userAccountControl` qiymatida `TRUSTED_FOR_DELEGATION` biti bor, obyekt domain controller emas. Ta'sir: serverni boshqarish huquqini olgan odam (lokal administratorlar ro'yxati ham dalilga qo'shiladi) unga Kerberos bilan ulangan foydalanuvchilar nomidan harakat qilishi mumkin. Tavsiya: bitni o'chirish; agar ilovaga delegatsiya kerak bo'lsa, ro'yxatli turga o'tish. Retest: LDAP bit filtri faqat DC'larni qaytaradi.

**Protocol transition'li xizmat akkaunti.** Dalil: `svc_web` da ro'yxat va `TRUSTED_TO_AUTH_FOR_DELEGATION` biti. Ta'sir: akkaunt egallansa, fayl serveriga himoyalanmagan istalgan foydalanuvchi nomidan kirish mumkin. Tavsiya: portal haqiqatan Kerberos bo'lmagan kirishdan o'tishi kerakmi, aniqlash. Kerak bo'lmasa bitni olib tashlash, parolni gMSA'ga o'tkazish.

**RBCD yozuvi.** Dalil: `WS-102$` obyektidagi atributda `svc_web` ko'rsatilgan. Savol: bu yozuvni kim, qachon va nima uchun qo'shgan? Qonuniy egasi topilmasa, u konfiguratsiya xatosi emas, balki tekshirilishi kerak bo'lgan hodisa bo'lishi ham mumkin, chunki ruxsatsiz qoldirilgan atribut izi shunday ko'rinadi. Bunday holda o'chirishdan oldin qiymatni saqlang va mijozning javob guruhiga xabar bering.

### Mijoz bilan suhbat

Ishlab chiquvchi "delegatsiya bo'lmasa portal ishlamaydi" deydi. Javob "o'chiring" emas. So'rang: portal qaysi backend'ga, kimning nomidan va qaysi amal uchun boradi? Ko'pincha javob bitta xizmat va bitta amal bo'ladi, demak cheklovsiz variant ortiqcha. Ba'zan backend foydalanuvchi shaxsini umuman ishlatmaydi: unda delegatsiya kerak emas, xizmatning o'z tor huquqi yetadi. Bu savollar tavsiyani bajarsa bo'ladigan qiladi.

## Misol: delegatsiya inventari va tuzatish

> **Ta'lim maqsadida.** Delegatsiya sozlamalarini katalogdan o'qish va mustahkamlash faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda egasining yozma ruxsati va scope doirasida bajaring. Ruxsatsiz o'qish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish), o'zgartirish 278-4-moddasi (Kompyuter axborotini modifikatsiyalashtirish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Laboratoriyada inventar ikki yo'l bilan olinadi: LDAP bit filtri va tayyor tahlil. `1.2.840.113556.1.4.803` qoidasi "barcha ko'rsatilgan bitlar yoqilgan" degani.

```pt run
const lab = pt.lab();
const names = (f: string) => lab.ad.ldap(f).map((r: any) => r.sAMAccountName).join(", ");
console.log("TRUSTED_FOR_DELEGATION:", names("(userAccountControl:1.2.840.113556.1.4.803:=524288)"));
console.log("protocol transition:   ", names("(userAccountControl:1.2.840.113556.1.4.803:=16777216)"));
console.log("constrained ro'yxat:   ", names("(msDS-AllowedToDelegateTo=*)"));
console.log("RBCD:                  ", names("(msDS-AllowedToActOnBehalfOfOtherIdentity=*)"));
pt.table(lab.ad.delegation(), ["account", "type", "to", "risk"]);
console.log("DC telemetriyasi:", lab.eng.events({ source: "dc" }).map((e: any) => e.kind + "(" + e.data.resultCount + ")").join(" "));
```

```text
TRUSTED_FOR_DELEGATION: DC01$, FS01$
protocol transition:    svc_web
constrained ro'yxat:    svc_web
RBCD:                   WS-102$
 account | type                            | to                           | risk
---------+---------------------------------+------------------------------+--------
 svc_web | constrained+protocol-transition | cifs/fs01.corp.avtopark.test | high
 FS01$   | unconstrained                   | istalgan xizmat              | high
 svc_web | rbcd                            | WS-102$                      | medium
DC telemetriyasi: ldap-query(2) ldap-query(1) ldap-query(1) ldap-query(1) ldap-query(36)
```

Bit filtri ikki obyekt qaytaradi: `DC01$` va `FS01$`. Birinchisi domain controller, unda bu bit standart, shuning uchun tahlil jadvalida yo'q. `FS01$` esa a'zo server: xuddi shu bit unda topilma. `svc_web` ikki marta ko'rinadi: protocol transition'li constrained delegation va `WS-102$` obyektidagi RBCD yozuvi. Telemetriyada faqat LDAP so'rovlari va katalog yig'ish: o'qishning o'zi Security logida kuzatilmaydi.

Endi topilmalarning dalili va tavsiyasini ko'ramiz.

```pt run
const lab = pt.lab();
for (const f of lab.ad.findings().filter((x: any) => x.category === "ad-delegation")) {
  console.log(f.severity, f.asset, "|", f.evidence[0]);
  console.log("   ", f.title);
}
```

```text
high svc_web | svc_web -> cifs/fs01.corp.avtopark.test
    Kerberos delegatsiyasi: constrained+protocol-transition
high FS01$ | FS01$ -> istalgan xizmat
    Kerberos delegatsiyasi: unconstrained
medium svc_web | svc_web -> WS-102$
    Kerberos delegatsiyasi: rbcd
```

Daraja ta'sir doirasiga qarab: protocol transition va unconstrained `high`, RBCD `medium`. Real hisobotda daraja nishon ahamiyatiga qarab qo'lda tekshiriladi: ish stoliga RBCD bilan domain controller'ga delegatsiya bir xil emas.

Tuzatish tartibi: server unconstrained'ini o'chirish, portaldagi delegatsiyani qayta ko'rib chiqish, resursdagi RBCD yozuvini tozalash va admin akkauntni delegatsiyadan himoyalash. Har qadamdan keyin qayta tekshiramiz.

```pt run
const lab = pt.lab();
const left = () => lab.ad.delegation().map((d: any) => d.account + ":" + d.type).join("; ") || "yo'q";
console.log("oldin:      ", left());
lab.ad.harden("FS01$", { noDelegation: true });
console.log("FS01 dan keyin:", left());
lab.ad.harden("svc_web", { noDelegation: true });
console.log("svc_web dan keyin:", left());
lab.ad.harden("WS-102$", { noDelegation: true });
console.log("WS-102 dan keyin:", left());
const adm = lab.ad.harden("adm_karimov", { sensitive: true });
console.log("adm_karimov bayroqlari:", lab.ad.uacFlags(adm.userAccountControl).join(", "));
console.log("DC yozuvlari:", lab.eng.events({ source: "dc" }).length, "(faqat katalog yig'ish; o'zgartirishlar hodisa qoldirmadi)");
```

```text
oldin:       svc_web:constrained+protocol-transition; FS01$:unconstrained; svc_web:rbcd
FS01 dan keyin: svc_web:constrained+protocol-transition; svc_web:rbcd
svc_web dan keyin: svc_web:rbcd
WS-102 dan keyin: yo'q
adm_karimov bayroqlari: NORMAL_ACCOUNT, NOT_DELEGATED
DC yozuvlari: 1 (faqat katalog yig'ish; o'zgartirishlar hodisa qoldirmadi)
```

`svc_web` ni tozalash RBCD qatorini o'chirmadi: u `WS-102$` obyektida turadi va alohida tozalandi. Haqiqiy muhitda har o'zgarishdan keyin ilova jamoasi portalning fayl ochishini tekshiradi, chunki noto'g'ri olib tashlangan delegatsiya "kirish rad etildi" bilan ko'rinadi. Bu model o'zgartirishlar uchun `4738` yoki `5136` yozmaydi; real DC'da audit yoqilgan bo'lsa yozadi va aynan shu yozuvlar o'zgarishning kim tomonidan qilinganini ko'rsatadi.

### Mashq: delegatsiya turini atributlardan aniqlash

Inventar skriptini o'zingiz yozgandek tasniflang. Starter faqat constrained ro'yxatni biladi.

```pt run
type Obj = { uac: number; delegateTo: string[]; allowedToAct: string[]; isDc?: boolean };

function delegationTypes(o: Obj): string[] {
  // TODO: unconstrained DC uchun hisoblanmaydi; protocol transition alohida bit
  const out: string[] = [];
  if (o.delegateTo.length) out.push("constrained");
  return out;
}

console.log(delegationTypes({ uac: 0x1000200, delegateTo: ["cifs/fs01.corp.avtopark.test"], allowedToAct: [] }).join(", "));
```

```pt test
const t = (o: any) => delegationTypes({ uac: 0x200, delegateTo: [], allowedToAct: [], ...o }).join(",");
check("a'zo serverda unconstrained", () => t({ uac: 0x81000 }) === "unconstrained");
check("DC uchun unconstrained yozilmaydi", () => t({ uac: 0x82000, isDc: true }) === "");
check("protocol transition ajratiladi", () => t({ uac: 0x1000200, delegateTo: ["a/b"] }) === "constrained+protocol-transition" && t({ delegateTo: ["a/b"] }) === "constrained");
check("rbcd boshqa turlar bilan birga", () => t({ delegateTo: ["a/b"], allowedToAct: ["x"] }) === "constrained,rbcd");
check("delegatsiyasiz obyekt", () => t({}) === "");
```

## Qachon qo'llamaslik kerak

**"Ko'rsatish uchun" delegatsiyani ishlatmang.** Konfiguratsiya atributlari va ruxsat yo'li dalil uchun yetadi. Delegatsiya orqali boshqa foydalanuvchi nomidan kirish real ma'lumotga tegish va akkauntni egallash demakdir: bu alohida ruxsat va juda tor test akkaunti talab qiladi.

**Delegatsiyani sinovsiz o'chirmang.** Ko'p ilovalar (portal, hisobot tizimi, SQL'ga bog'langan xizmatlar) unga tayanadi. O'zgarishdan oldin kimning nomidan nima chaqirilayotganini `4769` dan yig'ing.

**Protected Users'ni ommaviy qo'shmang.** AES kaliti yo'q eski akkaunt autentifikatsiya qila olmay qoladi, service akkauntga esa umuman qo'shilmaydi.

**Faqat bitlarga qaramang.** `TRUSTED_FOR_DELEGATION` DC'da normal. RBCD yozuvi qonuniy klaster yoki zaxira yechimi uchun ham bo'lishi mumkin. Egasi bilan tasdiqlang.

## Himoyachi nuqtai nazaridan

Delegatsiyaning davriy inventari uch so'rovdan iborat: `TRUSTED_FOR_DELEGATION` biti (DC'larsiz), `msDS-AllowedToDelegateTo` to'ldirilgan akkauntlar va RBCD atributi bor obyektlar. Natija egalari ro'yxati bilan solishtiriladi; yangi qator tekshiriladi.

Mustahkamlash tartibi:

1. a'zo serverlarda unconstrained delegation'ni o'chirish, kerak bo'lsa constrained yoki RBCD bilan almashtirish;
2. barcha Tier 0 akkauntlarga "cannot be delegated" belgisi (sinovdan keyin Protected Users);
3. kompyuter va xizmat obyektlariga yozish huquqini toraytirish, chunki RBCD shu huquqqa bog'liq;
4. `ms-DS-MachineAccountQuota` ni 0 qilish;
5. `4738`, `4742`, `5136` bo'yicha delegatsiya o'zgarishiga alert.

Hisobot qatorida tur, frontend akkaunt, nishon SPN, ta'sirlanadigan foydalanuvchilar doirasi, tavsiya va retest mezoni bo'lsin: "atribut bo'sh" yoki "bit o'chirilgan" kabi tekshiriladigan ifoda.

## Xulosa

- Delegatsiya xizmat foydalanuvchi nomidan boshqa xizmatga kirishi uchun kerak; xavf ishonch ko'chirilishida.
- Unconstrained cheklovsiz va TGT'larni serverda qoldiradi; constrained ro'yxatli; RBCD ruxsatni resursda saqlaydi.
- Protocol transition akkaunt egallanishi ta'sirini kengaytiradi.
- Imtiyozli akkauntlar delegatsiyadan himoyalanadi: "cannot be delegated" yoki sinovdan o'tgan Protected Users.
- Keyingi dars bu cheklovlarni butun tizimga aylantiradi: tiering va privileged access.
