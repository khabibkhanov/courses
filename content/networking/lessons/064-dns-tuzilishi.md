---
n: 64
slug: dns-tuzilishi
title: "DNS tuzilishi: zona, delegation, root va TLD"
summary: "DNS nomlar daraxti, label va FQDN, domain bilan zona farqi, zona kesimi (zone cut) va delegation, NS yozuvlari ota va bola zonada ikki joyda turishi, glue record nima uchun kerakligi, root zone va TLD'lar. Lokal lab'da root, TLD va ikkita authoritative server dig +norec bilan so'raladi: referral va aa bayrog'i ko'rinadi. Laboratoriyada authoritative server qarori (javob, referral, NXDOMAIN, REFUSED) va delegation tekshiruvi modellanadi, mashqda nom uchun zonalar zanjiri hisoblanadi."
duration: 45
sources:
  - id: rfc1034
    note: "2.4, 3.1, 4.2, 4.2.1, 4.3.2: DNS'ning uch qismi, nom bo'sh joyi va uzunlik chegaralari (label 63, nom 255 oktet), zona va zona kesimi, zona ma'lumotining to'rt qismi, NS yozuvlari va glue, authoritative server qaror algoritmi (referral qadami)"
  - id: rfc9499
    note: "Zone, delegation, apex, root zone, TLD, authoritative server, glue records va referral ta'riflari; 'lame delegation' atamasidan qochish tavsiyasi"
  - id: rfc8109
    note: "3.3: hozirgi root server nomlari root-servers.net bilan tugaydi"
  - id: rfc4786
    note: "Anycast xizmatlari; root DNS serverlar misol sifatida tilga olinadi"
  - id: iana-root
    note: "IANA Root Zone Database: root zone'dagi TLD'lar ro'yxati va ularning ma'muriy ma'lumoti (fon uchun)"
quiz:
  - q: "example.com zonasida eu.example.com uchun alohida zona delegation qilingan (NS yozuvi bor). Resolver example.com'ning authoritative serveridan app.eu.example.com ni so'radi. Server nima qaytaradi?"
    options:
      - "NXDOMAIN, chunki app.eu.example.com bu zonada saqlanmaydi"
      - "Javob yozuvini o'zi yaratadi, chunki example.com domain'i eu.example.com ni ham o'z ichiga oladi"
      - "Referral: aa bayrog'isiz javob, authority bo'limida eu.example.com uchun NS, additional'da glue manzillari"
      - "REFUSED, chunki eu.example.com boshqa zonaga tegishli"
    answer: 2
    explain: "Zona kesimidan pastdagi nomlar uchun server authoritative emas. U 4.3.2 qadamlari bo'yicha bola zonaning NS yozuvlarini authority bo'limiga, ular uchun bor bo'lgan manzillarni additional bo'limiga qo'yadi va resolverni bola zona serverlariga yo'naltiradi (aa yo'q). NXDOMAIN nom mavjud emasligini bildiradi, bu yerda esa nom boshqa zonada bor. Domain daraxtning bo'lagi, zona esa bitta server to'plami javob beradigan qism: ikkalasi bir xil emas. REFUSED server o'z zonasiga tegishli bo'lmagan nom uchun beriladi."
  - q: "com zonasida example.com uchun faqat NS ns1.example.com yozilgan va ns1.example.com'ning A yozuvi (glue) yo'q. Nima bo'ladi?"
    options:
      - "Resolver ns1.example.com manzilini topish uchun example.com serveridan so'rashi kerak, u esa shu serverning o'zi: aylanib qoladi va example.com ga yetib bo'lmaydi"
      - "Hech narsa: resolver manzilni keshdan oladi"
      - "TLD server javobni o'zi hosil qiladi va aa bayrog'ini qo'yadi"
      - "Resolver ns1.example.com ni root serverdan so'raydi va root manzilni biladi"
    answer: 0
    explain: "Server nomi delegation qilingan zonaning ichida bo'lsa (in-bailiwick), manzilini faqat shu zonadan olish mumkin, zonaga esa shu manzilsiz kirib bo'lmaydi. Glue shu doirani uzadi: ota zona manzilni referral bilan birga beradi. Kesh birinchi so'rovda bo'sh. Root faqat TLD delegationlarini biladi. TLD o'z zonasida bo'lmagan nom uchun authoritative emas."
  - q: "dig +norec bilan com serveridan example.com NS so'raldi. Javobda NS yozuvlari authority bo'limida, aa bayrog'i yo'q. Shu NS to'plami example.com'ning o'z serveridan so'ralsa nima o'zgaradi?"
    options:
      - "Hech narsa: ikkala server bir xil javob beradi"
      - "Ota zona NS'ni answer bo'limida beradi, bola authority'da"
      - "Bola server REFUSED qaytaradi, chunki NS faqat ota zonadan so'raladi"
      - "Bola zona serveri bir xil NS to'plamini answer bo'limida va aa bayrog'i bilan beradi: apex'dagi NS zonaning o'z ma'lumoti, ota zonadagisi esa delegation"
    answer: 3
    explain: "Ota zonadagi NS yozuvlari ota uchun authoritative ma'lumot emas, ular zona kesimini belgilaydi, shuning uchun aa yo'q va ular referralda authority'da keladi. Bola zonaning apex NS yozuvlari uning o'z ma'lumoti: aa bilan answer'da keladi. Ikki to'plam mos bo'lishi kerak, ammo ular ikki alohida joyda saqlanadi va ikki alohida kishi yuritishi mumkin."
  - q: "Zona uchun ota zonada ikkita NS (ns1, ns2) delegation qilingan, ns2 serveri esa o'chiq. Resolver'lar nima ko'radi?"
    options:
      - "Hammasi ishlaydi, chunki DNS har doim ikkala server javobini kutadi"
      - "Resolver ns2 ni tanlagan so'rovlar timeout bo'ladi va keyingi serverga o'tadi: o'rtacha kechikish oshadi, ba'zi resolver'lar ns2 ni yaxshi xotirlab, tez-tez ns1 ga boradi"
      - "Resolver ota zonadan NS ni o'chirib tashlaydi"
      - "Barcha so'rovlar SERVFAIL bilan tugaydi, chunki to'plam to'liq emas"
    answer: 1
    explain: "NS to'plami zahira va yuk taqsimlash uchun. Resolver bitta server javob bermasa boshqasiga o'tadi, lekin ketgan vaqt (timeout) so'rov kechikishiga qo'shiladi. Resolver'lar server tezligini kuzatib, yaxshisini afzal ko'radi, shu sababli buzilgan server ba'zi foydalanuvchilarga sezilmaydi, boshqalarga sekinlik beradi. Hamma so'rov yiqilmaydi, faqat bitta server qolsa va u ham ishlamasa."
  - q: "Root server example.com A yozuvini bilishi kerakmi? Nima uchun root zona faqat TLD'larga delegation beradi?"
    options:
      - "Ha, root hamma yozuvni saqlaydi, shuning uchun ham Internet'da yagona nuqta bor"
      - "Yo'q: root zona faqat TLD'lar uchun NS va glue'ni saqlaydi, qolgan ma'lumot delegation bilan quyi zonalar egalarida; shu tufayli ma'lumot taqsimlangan va root yuklamasi kichik"
      - "Ha, lekin faqat birinchi so'rovda, keyin TLD olib qo'yadi"
      - "Yo'q, chunki root faqat IP manzillarni saqlaydi, nomlarni emas"
    answer: 1
    explain: "Delegation boshqaruvni ham, ma'lumotni ham quyiga uzatadi: root TLD'lar uchun, TLD esa o'z zonalari ostidagi zonalar uchun NS beradi. Shu sababli bitta markaziy ma'lumot bazasi yo'q va yangi yozuv uchun root'ga murojaat kerak emas. Root'ga so'rov faqat keshda TLD NS yo'q bo'lganda keladi."
  - q: "Ichki DNS zonasiga kimdir uzunligi 70 belgi bo'lgan label (masalan pod nomi) bilan nom qo'shmoqchi. Nima uchun bu nom ishlamaydi?"
    options:
      - "DNS label'ida faqat lotin harflari bo'lishi mumkin"
      - "Zona ichida ikki nuqtadan ko'p label bo'lmaydi"
      - "Label 63 oktetgacha, to'liq nom esa 255 oktetgacha: uzunroq label simli formatda ifodalanmaydi (uzunlik maydoni 6 bit)"
      - "Faqat root zonada uzun label taqiqlangan"
    answer: 2
    explain: "RFC 1034 3.1 va RFC 1035 2.3.4: label 63 oktetdan, nom 255 oktetdan uzun bo'lmaydi. Label uzunligi baytining yuqori ikki biti siqish ko'rsatkichi uchun band (65-darsda batafsil), shuning uchun uzunlikka 6 bit qoladi. Daraxt chuqurligi yoki harflar tarkibi bu chegarani belgilamaydi."
task:
  title: "Nom uchun zonalar zanjiri"
  prompt: |
    `zoneChain(name, apexes)` funksiyasini yozing. U berilgan nom uchun root'dan boshlab, shu nomni o'z ichiga olgan barcha zonalar apex'larini qaytaradi: oxirgi element nom uchun authoritative zonadir.

    - `apexes` - mavjud zonalar apex'lari, ixtiyoriy tartibda (root `"."`).
    - Nom zona apex'ining o'zi yoki uning ostidagi nom bo'lsa, zona zanjirga kiradi. `notexample.com.` `example.com.` ostida emas (label chegarasi bo'yicha solishtiring).
    - Natijadagi apex'lar kichik harfda va oxirgi nuqta bilan yoziladi. Kirishdagi nom va apex'larda harf registri aralash bo'lishi, oxirgi nuqta bo'lmasligi mumkin (DNS nomlari registrga sezgir emas).
    - Tartib: root, keyin chuqurlik o'sishi bo'yicha. Takrorlar bo'lmaydi.
  lang: ts
  starter: |
    // Nom uchun zonalar zanjiri: root'dan boshlab, oxirgisi authoritative zona.
    function zoneChain(name: string, apexes: string[]): string[] {
      // TODO: nomni normallashtiring (kichik harf, oxirida nuqta), apex nomning o'zi yoki ota-nomi bo'lsa oling,
      // natijani label soni bo'yicha tartiblang.
      return apexes.filter((a) => a === name);
    }

    const apexes = [".", "com.", "example.com.", "eu.example.com."];
    console.log(zoneChain("www.example.com.", apexes));
    console.log(zoneChain("app.eu.example.com.", apexes));
  solution: |
    // Nom uchun zonalar zanjiri: root'dan boshlab, oxirgisi authoritative zona.
    function zoneChain(name: string, apexes: string[]): string[] {
      const norm = (s: string) => {
        const l = s.toLowerCase();
        return l.endsWith(".") ? l : l + ".";
      };
      const depth = (a: string) => (a === "." ? 0 : a.split(".").length - 1);
      const n = norm(name);
      const inside = new Set(apexes.map(norm).filter((a) => a === "." || n === a || n.endsWith("." + a)));
      return [...inside].sort((x, y) => depth(x) - depth(y));
    }

    const apexes = [".", "com.", "example.com.", "eu.example.com."];
    console.log(zoneChain("www.example.com.", apexes));
    console.log(zoneChain("app.eu.example.com.", apexes));
  solutionNotes: |
    - Nom zonaga tegishli bo'lishi uchun u apex'ning o'zi yoki `"." + apex` bilan tugashi kerak. Faqat `endsWith(apex)` yetarli emas: `notexample.com.` `example.com.` bilan tugaydi, lekin uning ostida emas. Nuqta bilan boshlanadigan qo'shimcha label chegarasini tekshiradi.
    - Root `"."` hamma nom uchun zanjir boshida turadi; uni alohida holat sifatida qaraymiz, chunki `"." + "."` hosil qilgan qo'shimcha mos kelmaydi.
    - Normallashtirish: DNS nomlari registrga sezgir emas (RFC 1034 3.1), oxirgi nuqta esa FQDN belgisi. Natijani `Set` orqali takrorlardan tozalaymiz.
    - Tartib label soni bilan beriladi: bu ota zona bola zonadan oldin turishini kafolatlaydi. Oxirgi element nom uchun authoritative zonadir: resolver shu zona serveridan javob kutadi.
  checklist:
    - "Nom va apex'lar kichik harfga o'tkazilib, oxirgi nuqta qo'shilgan"
    - "Solishtirish label chegarasi bo'yicha: notexample.com. example.com. ostida emas"
    - "Root zanjir boshida, tartib label soni bo'yicha"
    - "Takrorlar olib tashlangan, zona yo'q bo'lsa ota zonada to'xtaydi"
---

## Muammo

Servisingiz `pay.example.com` ga so'rov yuboradi va ba'zi pod'larda `getaddrinfo ENOTFOUND`, boshqalarida to'g'ri manzil qaytadi. Siz DNS panelida yozuvni qo'shgansiz, panel "saqlandi" deydi. Yana bir holat: domen ro'yxatdan o'tkazuvchisida NS'larni o'zgartirdingiz, lekin bir soatdan keyin ham yangi serverlar so'ralmayapti. Yoki jamoadagi hamkasbingiz `eu.example.com` uchun alohida DNS provayderini ulagan va endi `app.eu.example.com` ishlaydi, `www.example.com` esa eski provayderda qolgan.

Bu savollarning hammasi bitta narsaga borib taqaladi: nom bo'yicha ma'lumotni **kim** saqlaydi va resolver uni **qayerdan** topadi? Internet'da hamma nomlar yozilgan yagona katta jadval yo'q. Agar bunday jadval bo'lsa edi, har yangi yozuv uchun bitta markazga murojaat kerak bo'lardi va u bitta nosozlik nuqtasiga aylanardi. DNS buning o'rniga ma'lumotni daraxt bo'yicha taqsimlaydi, har bo'lakni alohida server to'plamiga topshiradi va bo'laklarni bir-biriga havolalar bilan bog'laydi. Bu darsda shu tuzilma: nomlar daraxti, zona, delegation, root va TLD. Xabar formati 65-darsda, resolve jarayoni 66-darsda batafsil.

## Asosiy g'oya

### Nomlar daraxti

DNS nomi nuqta bilan ajratilgan **label**'lardan iborat: `app.eu.example.com`. O'ngdagi label eng yuqori darajani bildiradi. Nomni daraxt yo'li deb o'qing: eng yuqorida bo'sh label'li **root**, uning ostida `com`, uning ostida `example`, undan keyin `eu`, `app`. To'liq yo'l oxiridagi nuqta bilan yoziladi: `app.eu.example.com.`. Bunday to'liq nom **FQDN** (fully qualified domain name) deyiladi, oxirgi nuqta esa "root'gacha ko'tarilgan" degani. `resolv.conf` dagi `search` ro'yxati bilan nuqtasiz nomlarga domen qo'shilishi aynan shu farqqa asoslanadi (71-darsda batafsil).

Label'ning uzunligi 63 oktetgacha, butun nom 255 oktetgacha bo'lishi mumkin (RFC 1034 3.1). Nomlarni solishtirishda harf registri hisobga olinmaydi. Ikki aka-uka label bir xil bo'lmaydi, ya'ni daraxtning har tuguni o'z ota-tuguni ostida noyob.

```mermaid
graph TD
    R["root (.)"] --> COM["com"]
    R --> ORG["org"]
    COM --> EX["example.com"]
    EX --> WWW["www.example.com"]
    EX --> EU["eu.example.com"]
    EU --> APP["app.eu.example.com"]
```

### Domain va zona bir xil emas

**Domain** - daraxtdagi tugun va uning ostidagi hamma narsa. `example.com` domain'i `www.example.com` ni ham, `app.eu.example.com` ni ham o'z ichiga oladi. **Zona** esa boshqa tushuncha: bitta server to'plami javob beradigan, daraxtning bog'langan qismi (RFC 1034 2.4: authoritative ma'lumot zona deb ataladigan birliklarga bo'linadi). Zonalarni bir-biridan **zone cut** (zona kesimi) ajratadi: kesimdan pastdagi nomlar boshqa zonaga tegishli.

Misol: `example.com` zonasi `www.example.com` ni saqlaydi, lekin `eu.example.com` ga kesim qo'yilgan bo'lsa, `app.eu.example.com` `eu.example.com` zonasiga tegishli. Domen bitta, zonalar ikkita. Shu farq ko'pincha ish tashkil qilish uchun ishlatiladi: jamoa o'z yarim-domenini o'zi boshqaradi, ota zonaga o'zgartirish kiritmasdan.

### Delegation: zonalarni bog'lash

Kesim ota zonada **NS** yozuvlari bilan belgilanadi: `eu.example.com. NS ns1.eu.example.com.` degan yozuv "bu nom ostidagi hamma narsani shu server so'ralsin" deydi. Bu yozuvlar to'plamini qo'yish jarayoni **delegation** deyiladi (RFC 9499 uni ota zonada bola zona nomi uchun NS to'plami qo'shish deb ta'riflaydi). Bola zonaning o'zi ham o'z apex'ida (zona nomining o'zida) xuddi shu NS'larni va **SOA** yozuvini saqlaydi.

Natijada NS ma'lumoti **ikki joyda** turadi: ota zonada (delegation) va bola zonada (apex). Ota zonadagi yozuvlar ota uchun authoritative ma'lumot emas, ular faqat "yo'l ko'rsatkich"; RFC 1034 4.2.1 ikki to'plam bir xil bo'lishi kerakligini aytadi. Mos kelmasa muammo chiqadi: bu darsning laboratoriyasi shuni tekshiradi.

### Glue record

Delegation bir muammoni keltiradi. `example.com` zonasi uchun NS `ns1.example.com` deb yozilgan. Resolver bu serverga ulanishi uchun uning IP manzili kerak. Manzil `ns1.example.com` ning A yozuvida, u esa aynan shu zonada saqlanadi, bu zonaga esa manzilsiz yetib bo'lmaydi. Aylana yopiladi.

Yechim: server nomi delegation qilingan zonaning ichida bo'lsa, ota zona nom bilan birga uning manzilini ham beradi. Bunday manzil yozuvlari **glue record** deyiladi. RFC 1034 4.2.1 va RFC 9499 bo'yicha glue faqat kesimdan pastdagi nomlar uchun kerak va u faqat referral javobida ishlatiladi. NS nomi boshqa zonada bo'lsa (masalan provayderning `ns.provider.example.net` serveri), glue shart emas: resolver u nomni alohida resolve qiladi.

### Root va TLD

Daraxtning tepasi **root zone**: apex'i bo'sh label. Uning vazifasi bitta: har bir yuqori daraja domen (**TLD**: `com`, `org`, `uz` va boshqalar) uchun NS va glue berish. Root zona `www.example.com` ni bilmaydi va bilishi shart emas. TLD zonalari ham xuddi shunday: `com` zonasi ichida `example.com` uchun NS bor, `www.example.com` yo'q. IANA root zone ma'lumotlar bazasini yuritadi va har TLD uchun ma'muriy ma'lumot, NS to'plamini ko'rsatadi.

Resolver root serverlarning manzillarini qayerdan oladi? Ular dasturning ichiga yoki konfiguratsiya faylga yozilgan **root hints** ro'yxatida turadi: bu DNS ma'lumoti emas, boshlang'ich nuqta. Hozirgi root server nomlarining hammasi `root-servers.net` bilan tugaydi (RFC 8109 3.3), va ularning bir nechtasi bitta manzilni ko'p joydan e'lon qiladi (anycast, RFC 4786).

## Chuqurroq: authoritative server qanday qaror qiladi

Zonani saqlaydigan va uning uchun javob beradigan server **authoritative server** deyiladi. U javobda `aa` (Authoritative Answer) bayrog'ini qo'yadi: bu "men bu nom uchun authoritative'man" degani. Server so'rov kelganda RFC 1034 4.3.2 algoritmi bo'yicha ishlaydi:

1. So'ralgan nom o'z zonasi ichidami? Yo'q bo'lsa server bu so'rovga javob bera olmaydi (amalda `REFUSED`).
2. Nomga yetguncha zona kesimlari bormi: apex'dan nomga qarab yurib, apex'dan boshqa nomda NS yozuvi uchrasa, bu delegation. Server **referral** qaytaradi: authority bo'limida bola zonaning NS yozuvlari, additional bo'limida bor bo'lgan glue manzillar, `aa` yo'q.
3. Kesim bo'lmasa, nom zonada bormi? Yozuv turi mos bo'lsa answer bo'limida javob va `aa`.
4. Nom bor, lekin so'ralgan turdagi yozuv yo'q: `NOERROR` va bo'sh answer ("NODATA"), authority'da SOA.
5. Nomning o'zi yo'q: `NXDOMAIN` (name error), authority'da SOA.

Eng nozik joy 2-qadamning tartibi: kesim tekshiruvi nom mavjudligini tekshirishdan oldin keladi. Shuning uchun ota zonaning serveri `eu.example.com` uchun NS so'raganda ham referral qaytaradi, javob emas: shu nom kesim nuqtasi, ota zona uning ma'lumoti uchun authoritative emas.

Bayroqlar va bo'limlar tafsiloti 65-darsda. Record turlari (A, AAAA, CNAME, MX va boshqalar) 67-darsda, SOA ichidagi maydonlarning negative cache bilan aloqasi 68-darsda.

## Misol: lokal zonalar va dig

### Real javoblar: root, TLD, authoritative

Laboratoriyaning tashqi Internet'i yo'q, shuning uchun to'rt qatlamli ierarxiyani lokal'da qurdim: Python'da yozilgan kichik authoritative server (o'quv uchun; BIND yoki NSD emas) loopback'ning `127.64.0.1`-`127.64.0.5` manzillarida ishlaydi. `127.64.0.1` - root zona (NS nomi o'quv uchun `a.rootlab.`), `127.64.0.2` - `com`, `127.64.0.3` va `127.64.0.4` - `example.com` ning ikkita serveri, `127.64.0.5` - `eu.example.com`. `dig +norec` rekursiyani so'ramaydi: server faqat o'zida borini qaytaradi. Root'dan so'raymiz:

```bash
dig +norec +noedns +noall +comments +answer +authority +additional @127.64.0.1 example.com NS
```

```text
;; Got answer:
;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 35059
;; flags: qr; QUERY: 1, ANSWER: 0, AUTHORITY: 1, ADDITIONAL: 1

;; AUTHORITY SECTION:
com.			172800	IN	NS	a.nic.com.

;; ADDITIONAL SECTION:
a.nic.com.		172800	IN	A	127.64.0.2
```

Root `example.com` ni bilmaydi: u `com` ga delegation beradi. Javobda `aa` yo'q, `ANSWER: 0`. `a.nic.com` nomi `com` zonasi ichida, shuning uchun manzili glue sifatida additional'da keldi. Endi `com` serveri:

```bash
dig +norec +noedns +noall +comments +answer +authority +additional @127.64.0.2 example.com NS
```

```text
;; Got answer:
;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 63395
;; flags: qr; QUERY: 1, ANSWER: 0, AUTHORITY: 2, ADDITIONAL: 2

;; AUTHORITY SECTION:
example.com.		172800	IN	NS	ns1.example.com.
example.com.		172800	IN	NS	ns2.example.com.

;; ADDITIONAL SECTION:
ns1.example.com.	172800	IN	A	127.64.0.3
ns2.example.com.	172800	IN	A	127.64.0.4
```

Bu delegation: ikkita NS va ikkala glue. Nihoyat zonaning o'z serveriga xuddi shu savol:

```bash
dig +norec +noedns +noall +comments +answer +authority +additional @127.64.0.3 example.com NS
```

```text
;; Got answer:
;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 63134
;; flags: qr aa; QUERY: 1, ANSWER: 2, AUTHORITY: 0, ADDITIONAL: 2

;; ANSWER SECTION:
example.com.		3600	IN	NS	ns1.example.com.
example.com.		3600	IN	NS	ns2.example.com.

;; ADDITIONAL SECTION:
ns1.example.com.	3600	IN	A	127.64.0.3
ns2.example.com.	3600	IN	A	127.64.0.4
```

Bir xil NS to'plami, lekin bu safar `aa` bayrog'i bor va yozuvlar answer bo'limida, TTL ham boshqa (3600, ota zonada 172800): ikki nusxa mustaqil saqlanadi. Zona ichida esa `eu.example.com` ga kesim qo'yilgan:

```bash
dig +norec +noedns +noall +comments +answer +authority +additional @127.64.0.3 app.eu.example.com A
```

```text
;; Got answer:
;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 51859
;; flags: qr; QUERY: 1, ANSWER: 0, AUTHORITY: 1, ADDITIONAL: 1

;; AUTHORITY SECTION:
eu.example.com.		3600	IN	NS	ns1.eu.example.com.

;; ADDITIONAL SECTION:
ns1.eu.example.com.	3600	IN	A	127.64.0.5
```

`example.com` serveri `app.eu.example.com` ni "bilmaydi", u uni `eu.example.com` serveriga yo'naltiradi. Shu yerda domen va zona farqi amalda ko'rinadi.

### Authoritative qarori laboratoriyada

Endi shu qarorning o'zini kodda ko'ramiz. Zona ichida `eu.example.com` ga kesim bor; funksiya 4.3.2 ning yuqoridagi qadamlarini bajaradi.

```net run
type RR = { name: string; type: string; data: string };
const origin = "example.com.";
const rrs: RR[] = [
  { name: "example.com.", type: "SOA", data: "ns1.example.com. hostmaster.example.com. 2026121501" },
  { name: "example.com.", type: "NS", data: "ns1.example.com." },
  { name: "example.com.", type: "NS", data: "ns2.example.com." },
  { name: "ns1.example.com.", type: "A", data: "198.51.100.1" },
  { name: "ns2.example.com.", type: "A", data: "198.51.100.2" },
  { name: "www.example.com.", type: "A", data: "192.0.2.10" },
  { name: "eu.example.com.", type: "NS", data: "ns1.eu.example.com." },
  { name: "ns1.eu.example.com.", type: "A", data: "203.0.113.5" },
];

// Authoritative server qarori (RFC 1034 4.3.2 qadamlari, soddalashtirilgan).
function lookup(qname: string, qtype: string) {
  if (qname !== origin && !qname.endsWith("." + origin)) return { natija: "REFUSED", aa: false, javob: "-" };
  const labels = qname.split(".").filter(Boolean);
  const base = origin.split(".").filter(Boolean).length;
  for (let i = labels.length - base - 1; i >= 0; i--) { // apex'ga yaqindan qnamega qarab
    const cut = labels.slice(i).join(".") + ".";
    const ns = rrs.filter((r) => r.name === cut && r.type === "NS");
    if (ns.length) {
      const glue = rrs.filter((r) => r.type === "A" && ns.some((n) => n.data === r.name));
      return { natija: "referral", aa: false, javob: ns.map((n) => n.data).join(",") + " + glue " + glue.map((g) => g.data).join(",") };
    }
  }
  const hit = rrs.filter((r) => r.name === qname && r.type === qtype);
  if (hit.length) return { natija: "answer", aa: true, javob: hit.map((h) => h.data).join(",") };
  return { natija: rrs.some((r) => r.name === qname) ? "NODATA" : "NXDOMAIN", aa: true, javob: "SOA" };
}

net.table(
  [["www.example.com.", "A"], ["www.example.com.", "AAAA"], ["mail.example.com.", "A"], ["app.eu.example.com.", "A"], ["eu.example.com.", "NS"], ["example.org.", "A"]]
    .map(([q, t]) => ({ so_rov: `${q} ${t}`, ...lookup(q, t) })),
);
```

```text
 so_rov                | natija   | aa    | javob
-----------------------+----------+-------+----------------------------------------
 www.example.com. A    | answer   | true  | 192.0.2.10
 www.example.com. AAAA | NODATA   | true  | SOA
 mail.example.com. A   | NXDOMAIN | true  | SOA
 app.eu.example.com. A | referral | false | ns1.eu.example.com. + glue 203.0.113.5
 eu.example.com. NS    | referral | false | ns1.eu.example.com. + glue 203.0.113.5
 example.org. A        | REFUSED  | false | -
```

Oltita so'rovning oltita turli natijasi. `www ... A` javob (`aa`). `www ... AAAA`: nom bor, lekin AAAA yo'q, bu NODATA, authority'da SOA keladi. `mail` nomi umuman yo'q: NXDOMAIN. `app.eu` ham, `eu.example.com NS` ham referral: ikkinchisida nom zonaning o'zida mavjud, lekin kesim nuqtasi bo'lgani uchun ota zona javob bermaydi, bu `dig` bilan `@127.64.0.2` chiqishidagi holatga mos. `example.org` bu zonaga umuman tegishli emas: `REFUSED`. Yuqoridagi `aa` ustuni `dig` chiqishidagi bayroqlarga mos tushadi: faqat javob, NODATA va NXDOMAIN `aa` bilan keladi.

### Delegation tekshiruvi

Ota va bola zonadagi NS to'plamlari mos kelmaydigan holat production'da eng ko'p uchraydigan delegation xatosi. Funksiya uch xil nomuvofiqlikni topadi: ota zonada bor, bola zonada yo'q; teskari; zona ichidagi NS nomi uchun glue yo'q.

```net run
type Deleg = { zone: string; parentNs: string[]; childNs: string[]; glue: Record<string, string> };

// Ota zonadagi NS to'plami, bola zonaning apex NS to'plami va glue bir-biriga mosmi?
function check(d: Deleg): string[] {
  const issues: string[] = [];
  for (const n of d.parentNs) if (!d.childNs.includes(n)) issues.push(`${n}: ota zonada bor, bola zona apex'ida yo'q`);
  for (const n of d.childNs) if (!d.parentNs.includes(n)) issues.push(`${n}: bola zonada bor, ota zonada yo'q`);
  for (const n of d.parentNs)
    if (n.endsWith("." + d.zone) && !d.glue[n]) issues.push(`${n}: zona ichidagi nom, lekin glue yo'q (resolver aylanib qoladi)`);
  return issues;
}

const cases: Deleg[] = [
  { zone: "example.com.", parentNs: ["ns1.example.com.", "ns2.example.com."], childNs: ["ns1.example.com.", "ns2.example.com."], glue: { "ns1.example.com.": "198.51.100.1", "ns2.example.com.": "198.51.100.2" } },
  { zone: "example.net.", parentNs: ["ns1.example.net.", "ns2.example.net."], childNs: ["ns1.example.net."], glue: { "ns1.example.net.": "198.51.100.1", "ns2.example.net.": "198.51.100.2" } },
  { zone: "example.org.", parentNs: ["ns1.example.org."], childNs: ["ns1.example.org."], glue: {} },
  { zone: "example.org.", parentNs: ["ns.provider.example.net."], childNs: ["ns.provider.example.net."], glue: {} },
];
net.table(cases.map((c) => {
  const p = check(c);
  return { zona: c.zone, ns_soni: c.parentNs.length, holat: p.length ? "MUAMMO" : "OK", tafsilot: p.join("; ") || "-" };
}));
```

```text
 zona         | ns_soni | holat  | tafsilot
--------------+---------+--------+--------------------------------------------------------------------------------
 example.com. | 2       | OK     | -
 example.net. | 2       | MUAMMO | ns2.example.net.: ota zonada bor, bola zona apex'ida yo'q
 example.org. | 1       | MUAMMO | ns1.example.org.: zona ichidagi nom, lekin glue yo'q (resolver aylanib qoladi)
 example.org. | 1       | OK     | -
```

Birinchi zona to'g'ri: ikkala tomonda bir xil to'plam va glue bor. Ikkinchisida ota zona hali `ns2` ni ko'rsatadi, bola zona esa uni olib tashlagan: resolver'lar `ns2` ga borishda davom etadi va u javob bermasa, har bunday so'rov timeout'ga sarflanadi. Uchinchisida NS nomi zona ichida, lekin glue yo'q: resolver na manzilni, na zonani topa oladi. To'rtinchisida NS nomi boshqa zonada (`provider.example.net`), shuning uchun glue shart emas va delegation to'g'ri.

### Mashq: nom uchun zonalar zanjiri

`zoneChain` funksiyasini yozing: nom va zona apex'lari berilganda root'dan boshlab shu nomni o'z ichiga olgan zonalar ro'yxatini qaytarsin. Bu resolver har so'rovda bosib o'tadigan zonalar ketma-ketligi (66-darsda ko'ramiz). Testlar turli apex to'plamlari, harf registri va `notexample.com.` kabi tuzoqni tekshiradi.

```net run
// Nom uchun zonalar zanjiri: root'dan boshlab, oxirgisi authoritative zona.
function zoneChain(name: string, apexes: string[]): string[] {
  // TODO: nomni normallashtiring (kichik harf, oxirida nuqta), apex nomning o'zi yoki ota-nomi bo'lsa oling,
  // natijani label soni bo'yicha tartiblang.
  return apexes.filter((a) => a === name);
}

const apexes = [".", "com.", "example.com.", "eu.example.com."];
console.log(zoneChain("www.example.com.", apexes));
console.log(zoneChain("app.eu.example.com.", apexes));
```

```net test
const J = (x: unknown) => JSON.stringify(x);
check("eu zonasi bor: app.eu.example.com. to'rt zona orqali o'tadi", () => J(zoneChain("app.eu.example.com.", [".", "com.", "example.com.", "eu.example.com."])) === J([".", "com.", "example.com.", "eu.example.com."]));
check("eu zonasi yo'q: nom example.com. zonasida qoladi", () => J(zoneChain("app.eu.example.com.", [".", "com.", "example.com."])) === J([".", "com.", "example.com."]));
check("harf registri va oxirgi nuqta e'tiborga olinmaydi", () => J(zoneChain("WWW.Example.COM", ["EXAMPLE.com", ".", "com"])) === J([".", "com.", "example.com."]));
check("notexample.com. example.com. ostida emas", () => J(zoneChain("notexample.com.", [".", "com.", "example.com."])) === J([".", "com."]));
check("apex'lar aralash tartibda, org TLD", () => J(zoneChain("api.example.org.", ["example.org.", "org.", ".", "example.com."])) === J([".", "org.", "example.org."]));
check("apex'ning o'zi ham o'z zonasiga kiradi", () => J(zoneChain("eu.example.com.", [".", "com.", "example.com.", "eu.example.com."])) === J([".", "com.", "example.com.", "eu.example.com."]));
```

Starter faqat nomga aynan teng apex'ni qaytaradi, shuning uchun testlar o'tmaydi. Avval normallashtirish funksiyasini yozing, keyin apex nomning ota-nomi ekanligini label chegarasi bilan tekshiring (`"." + apex` bilan tugashi).

## Qachon qo'llamaslik kerak

- **Har subdomain uchun alohida zona.** Delegation kuchli vosita, lekin har zona uchun alohida SOA, NS to'plami, ikki joyda saqlanadigan yozuvlar va ularni sinxron ushlash kerak. Faqat boshqaruv yoki provayder ajratilishi kerak bo'lsa (jamoa o'z yarim-domenini boshqaradi, ichki va tashqi DNS ajratiladi) zona oching. Oddiy `api.example.com` uchun A yoki CNAME yozuvi yetarli.
- **"Ro'yxatdan o'tkazuvchi panelida NS'ni o'zgartirdim, demak hammaga yetdi".** Panel delegation yozuvini TLD zonasida o'zgartiradi. Resolver'lar eski NS to'plamini ota zonaning TTL'i (yuqoridagi misolda 172800 s, ya'ni ikki kun) davomida saqlashi mumkin. Eski provayderni delegation ko'chib bo'lguncha o'chirmang (68-darsda batafsil).
- **"Root hamma yozuvni biladi".** Yuqorida ko'rdik: root faqat TLD delegationlarini beradi. Root serverlar buzilsa ham keshda TLD NS bo'lgan resolver ishlashda davom etadi.
- **Delegation orqali himoya.** Delegation boshqaruvni ajratadi, xavfsizlikni emas. Bola zona egasi o'z zonasida istalgan yozuvni yozishi mumkin; zona ma'lumotining haqiqiyligi DNSSEC bilan tekshiriladi (69-darsda batafsil).
- **`lame delegation` atamasi.** RFC 9499 bu atamani tarixiy deb hisoblaydi va ishlatmaslikni tavsiya qiladi; "delegation mos emas" yoki "NS javob bermayapti" deb aniq yozing.

## Production'da

- **Delegation'ni tekshiring.** Ota zonadagi NS to'plamini va bola zona serverlari javobini solishtiring: `dig +norec @<TLD-server> example.com NS` (authority bo'limi) va har bir NS serveridan `dig +norec @ns1 example.com NS` (answer bo'limi, `aa` bayrog'i). To'plamlar mos bo'lishi va har server `aa` bilan javob berishi kerak. Server javob bermasa yoki `aa`siz javob bersa, delegation buzuq.
- **Kamida ikkita NS, turli tarmoqda.** Bitta provayder yoki bitta ma'lumot markazidagi ikkita server bitta nosozlik nuqtasi. NS'lar turli IP tarmoq va, imkon bo'lsa, turli provayderlarda bo'lsin.
- **TTL bilan rejalashtiring.** Delegation o'zgartirishdan oldin bola zonadagi NS va yozuvlarning TTL'ini pasaytiring, ota zonadagi NS TTL'ini esa (yuqorida 172800) sizning boshqaruvingizdan tashqarida ekanini hisobga oling.
- **Zona yangilanishini kuzating.** SOA serial raqami ikkita serverda bir xilmi: farq bo'lsa, sinxronizatsiya buzilgan va ba'zi foydalanuvchilar eski javob oladi. `dig +short @ns1 example.com SOA` va `@ns2` ni solishtiring.
- **Resolver tomonidan.** `ENOTFOUND` (Node.js `dns`) va `SERVFAIL` farqini bilib oling: biri nom mavjud emasligini, ikkinchisi zanjirning biror joyi buzilganini ko'rsatadi (71 va 66-darslarda batafsil).

## Xulosa

- DNS ma'lumotni yagona jadvalda emas, nomlar daraxti bo'yicha taqsimlangan zonalarda saqlaydi; har zona o'z authoritative server to'plamiga ega.
- Domain daraxtning bo'lagi, zona esa bitta server to'plami javob beradigan qismi: kesim (delegation) ostidagi nomlar boshqa zonaga tegishli.
- Delegation ota zonadagi NS yozuvlari bilan beriladi; shu NS to'plami bola zonaning apex'ida ham turadi va ikkalasi mos bo'lishi kerak. Ota nusxasi `aa`siz referral'da, bola nusxasi `aa` bilan answer'da keladi.
- NS nomi o'z zonasi ichida bo'lsa, ota zona glue record beradi, aks holda zonaga kirib bo'lmaydi.
- Root zona faqat TLD'larga, TLD esa o'z ostidagi zonalarga delegation beradi; resolver root manzillarini root hints'dan oladi.
- Authoritative server kesim nuqtasini nom mavjudligidan oldin tekshiradi: referral, answer, NODATA, NXDOMAIN va REFUSED farqini `aa`, `rcode` va bo'limlardan o'qing.
