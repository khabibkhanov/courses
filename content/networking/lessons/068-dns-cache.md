---
n: 68
slug: dns-cache
title: "Caching, TTL va negative caching"
summary: "DNS javobi qancha vaqt saqlanishi: TTL ma'nosi va uning har bosqichda kamayishi, kesh qatlamlari (ilova, stub, rekursiv resolver), RRset TTL'i, TTL 0 va yuqori chegara. Mavjud bo'lmagan nom va mavjud nomda yo'q tur (NXDOMAIN va NODATA) uchun negative caching: SOA yozuvidagi TTL va minimum maydonlarining kichigi ishlatilishi, SERVFAIL'ni keshlash chegarasi. Serve-stale (RFC 8767) resolver'ni autoritativ server uzilishidan qanday himoya qilishi. Real Linux va Node.js'da dns.lookup va dns.resolve4 keshsiz ishlashi o'lchanadi, TTL oshirish va kamaytirish bilan migratsiya jadvali modelda hisoblanadi, TTL'ni hurmat qiladigan kesh mashq sifatida yoziladi."
duration: 50
sources:
  - id: rfc1034
    note: "3.6: TTL keshdagi yozuv uchun vaqt chegarasi; o'zgarish oldindan ma'lum bo'lsa TTL oldin kamaytiriladi va o'zgarishdan keyin qaytariladi"
  - id: rfc2308
    note: "Negative caching: NXDOMAIN va NODATA ta'rifi, SOA yozuvi authority bo'limida bo'lishi, negative TTL = SOA TTL va minimum maydonining kichigi, SERVFAIL keshi 5 daqiqadan oshmasligi, tavsiya etilgan yuqori chegara 1-3 soat"
  - id: rfc8767
    note: "Serve-stale: muddati o'tgan yozuvni faqat yangilash muvaffaqiyatsiz bo'lganda berish, stale javobdagi TTL tavsiyasi 30 soniya, client response timer 1.8 soniya, max stale timer 1-3 kun"
  - id: rfc2181
    note: "5.2: RRset ichida TTL bir xil; 8: TTL qiymatlari oralig'i"
quiz:
  - q: "`api.example.com` ning A yozuvi TTL 3600 bilan 10:00 da yangi IP'ga o'zgartirildi. Eski IP'ni oxirgi marta resolver'lar qachongacha qaytarishi mumkin va bunday migratsiyani qanday rejalash kerak?"
    options:
      - "10:00 dan boshlab yangi IP, chunki resolver har so'rovda autoritativ serverdan so'raydi"
      - "10:05 gacha: TTL faqat oxirgi 5 daqiqaga ta'sir qiladi"
      - "11:00 gacha: o'zgartirishdan oldin keshlangan yozuv TTL tugaguncha saqlanadi. Shuning uchun o'zgartirishdan kamida eski TTL qadar oldin TTL'ni (masalan 300) pasaytirish, so'ng IP'ni almashtirish kerak"
      - "TTL ahamiyatsiz: A yozuvini o'zgartirgach serverlar o'zaro xabar berib keshni tozalaydi"
    answer: 2
    explain: "TTL yozuvni keshlash muddati: resolver yozuvni 10:00 dan sal oldin olgan bo'lsa, u 11:00 atrofigacha eskisini beradi. Autoritativ server keshlarni tozalash uchun xabar yubormaydi. To'g'ri tartib: eski TTL qadar oldin yangi (kichik) TTL'ni joriy qiling, shu vaqt o'tgach IP'ni almashtiring, barqarorlashgach TTL'ni qaytaring. Darsdagi modelda TTL 3600 da 15 daqiqada 22%, TTL 300 da 5 daqiqada hamma resolver yangilangan."
  - q: "Zona SOA: TTL 3600, minimum 300. Deploy qiluvchi `yangi.example.com` nomini zonaga kiritishdan 2 daqiqa oldin `yangi.example.com` A so'rovi NXDOMAIN qaytargan edi. Resolver'dagi bu javob qachongacha yaroqli?"
    options:
      - "Birinchi so'rovdan 300 soniya: negative TTL = min(SOA TTL, minimum) = 300, shuning uchun yangi yozuv eng ko'pi bilan 3 daqiqadan keyin ko'rinadi"
      - "Birinchi so'rovdan 3600 soniya, chunki SOA yozuvining TTL'i ishlatiladi"
      - "NXDOMAIN umuman keshlanmaydi, shuning uchun yozuv darhol ko'rinadi"
      - "Zonada yangi yozuv paydo bo'lishi bilan resolver keshni o'zi o'chiradi"
    answer: 0
    explain: "RFC 2308: negative javob SOA yozuvining TTL'i va minimum maydonining kichigi bilan keshlanadi (bu yerda 300). Birinchi so'rovdan 2 daqiqa o'tgan, demak yozuv yana 3 daqiqa ko'rinmasligi mumkin. Ikkinchi variant minimum'ni unutadi, uchinchi va to'rtinchi variantlar negative caching mavjudligini va keshni resolver'dan tozalash imkoni yo'qligini inkor qiladi."
  - q: "Node.js dasturi bir xil nom uchun `dns.lookup` ni 3 marta chaqirganda, zona serveri 6 so'rov (3 A va 3 AAAA) ko'rdi. Bundan qanday xulosa chiqadi?"
    options:
      - "Server javobning TTL'ini noto'g'ri bergan"
      - "Dastur darajasida DNS keshi yo'q: har chaqiruv resolver'ga boradi (resolver keshlayotgan bo'lsa ham). Takroriy so'rovlar kechikishi uchun ulanishlarni qayta ishlatish (keep-alive) yoki ilovada TTL'ga mos kesh kerak"
      - "Node.js A javobini keshlaydi, lekin AAAA'ni keshlamaydi"
      - "TTL 60 bo'lgani uchun Node.js har 10 soniyada yangilab turadi"
    answer: 1
    explain: "Laboratoriyada serverga bevosita keladigan so'rovlar ko'rsatilgan: dns.lookup tizim resolver'iga (getaddrinfo) murojaat qiladi va bu muhitda har chaqiruvda yangi A va AAAA so'rovlari ketdi. Real production'da tizim resolver'i yoki klaster DNS'i keshlashi mumkin, lekin ilova ichida kesh yo'q. Server TTL'ni to'g'ri bergan (resolve4 TTL 60 qaytardi), A va AAAA ikkalasi ham keshlanmadi va 10 soniyalik yangilash hech qayerda yo'q."
  - q: "Rekursiv resolver `example.com` ning A yozuvini TTL 300 bilan olgan va keshlagan. 100 soniyadan keyin stub shu resolver'dan so'radi. Javobdagi TTL nima va nega?"
    options:
      - "300: resolver asl qiymatni beradi, chunki TTL autoritativ serverga tegishli"
      - "100: resolver so'ralgan vaqtni yozadi"
      - "0: kesh orqali berilgan javobda TTL doim 0"
      - "200: resolver TTL'ni keshda o'tgan vaqtga kamaytirib beradi, shunda quyi keshlar (stub, ilova) yozuvni autoritativ TTL'dan uzoqroq saqlab qo'ymaydi"
    answer: 3
    explain: "Kesh har javobda qolgan TTL'ni beradi. Agar resolver 300 ni qaytarib bersa, stub yana 300 soniya saqlardi va umumiy muddat 400 soniyaga cho'zilardi: har kesh qatlami bilan eskirish kengayib borardi. Qolgan TTL zanjir bo'ylab umumiy muddatni asl TTL'ga bog'laydi."
  - q: "Autoritativ serverlar ishlamayapti. Resolver'da `shop.example.com` A yozuvi 20 daqiqa oldin muddati o'tgan. Serve-stale (RFC 8767) yoqilgan. Resolver nima qiladi?"
    options:
      - "Darhol eski yozuvni beradi, autoritativ serverga umuman bormaydi"
      - "SERVFAIL beradi, chunki muddati o'tgan yozuvni ishlatish taqiqlangan"
      - "Avval yangilashga urinadi; muvaffaqiyatsiz bo'lsa, muddati o'tgan yozuvni qisqa TTL (tavsiya 30 soniya) bilan beradi va autoritativ serverni qayta tekshirishni keyinga qoldiradi"
      - "Faqat NXDOMAIN keshini beradi"
    answer: 2
    explain: "RFC 8767 stale ma'lumotni faqat yangilash urinishi muvaffaqiyatsiz bo'lgandan keyin ishlatishni belgilaydi. Stale javobda TTL 0 dan katta bo'lishi shart (tavsiya 30 soniya), shunda klientlar uni uzoq saqlamaydi. Birinchi variant yangilashni o'tkazib yuboradi, ikkinchisi serve-stale'ning mohiyatini inkor qiladi, to'rtinchisi esa mavzuga aloqasiz."
  - q: "`mail1.example.com` uchun AAAA so'rovi NOERROR va javob bo'limida yozuvsiz, authority bo'limida SOA bilan keldi. Resolver nimani keshlaydi va nima oqibati bor?"
    options:
      - "Nomning o'zi mavjud emasligini: shu nomga A so'rovi ham endi javobsiz qoladi"
      - "Faqat shu nom va AAAA turi uchun 'yo'q' degan javobni (NODATA); A so'rovi alohida keshlanadi va mavjud A yozuvini topadi"
      - "Hech narsa: NOERROR javobi keshlanmaydi"
      - "SOA yozuvini keshlaydi va butun zonani yo'q deb hisoblaydi"
    answer: 1
    explain: "NODATA (NOERROR, javob yo'q) nom bor, lekin so'ralgan turda yozuv yo'q degani va u <nom, tur, class> bo'yicha keshlanadi. Shuning uchun A alohida so'raladi va ishlaydi. NXDOMAIN esa butun nomning yo'qligi (nom ostidagi barcha turlar uchun). SOA javobda negative TTL'ni hisoblash uchun keladi, zonani o'chirmaydi."
task:
  title: "TTL'ni hurmat qiladigan DNS keshi"
  prompt: |
    `DnsCache` klassini to'ldiring.

    - Kalit: nom (kichik harflarda, oxirgi nuqtasiz) va tur (katta harflarda). `shop.example.com`, `Shop.Example.COM.` bir xil nom.
    - `put(name, type, value, ttl, now)` musbat javobni saqlaydi. Yozuv `now + ttl` da eskiradi. `ttl <= 0` bo'lsa saqlanmaydi.
    - `putNegative(name, type, soaTtl, soaMinimum, now)` negative javobni saqlaydi, TTL `min(soaTtl, soaMinimum)`. `value` `null` bo'ladi.
    - `get(name, type, now)` yaroqli yozuv uchun `{ value, ttlLeft }` qaytaradi (`ttlLeft = expires - now`), muddati o'tgan bo'lsa (`now >= expires`) `undefined`.

    Testlar qolgan TTL kamayishini, muddat chegarasini, nom normallashtirishni va negative TTL formulasini tekshiradi.
  lang: ts
  starter: |
    type Cached = { value: string[] | null; ttlLeft: number }; // value null: negative javob (NXDOMAIN yoki NODATA)

    class DnsCache {
      private entries = new Map<string, { value: string[] | null; expires: number }>();

      // Musbat javobni saqlaydi. ttl soniyada, now - joriy vaqt (soniya).
      put(name: string, type: string, value: string[], ttl: number, now: number): void {
        // TODO: kalit nomning kichik harflaridagi shakli + tur; expires = now + ttl
        this.entries.set(name + "/" + type, { value, expires: now + ttl });
      }

      // Negative javobni saqlaydi: TTL = min(SOA yozuvining TTL'i, SOA minimum maydoni).
      putNegative(name: string, type: string, soaTtl: number, soaMinimum: number, now: number): void {
        // TODO
      }

      // Yaroqli yozuv bo'lsa value va qolgan TTL'ni qaytaradi, aks holda undefined.
      get(name: string, type: string, now: number): Cached | undefined {
        const e = this.entries.get(name + "/" + type);
        if (!e) return undefined;
        // TODO: muddati o'tgan bo'lsa undefined; ttlLeft = expires - now
        return { value: e.value, ttlLeft: 0 };
      }
    }

    const c = new DnsCache();
    c.put("api.example.com", "A", ["192.0.2.20"], 60, 0);
    console.log(JSON.stringify(c.get("api.example.com", "A", 10)));
    console.log(JSON.stringify(c.get("api.example.com", "A", 60)));
  solution: |
    type Cached = { value: string[] | null; ttlLeft: number }; // value null: negative javob (NXDOMAIN yoki NODATA)

    class DnsCache {
      private entries = new Map<string, { value: string[] | null; expires: number }>();
      private key(name: string, type: string): string {
        return name.toLowerCase().replace(/\.$/, "") + "/" + type.toUpperCase();
      }

      // Musbat javobni saqlaydi. ttl soniyada, now - joriy vaqt (soniya).
      put(name: string, type: string, value: string[], ttl: number, now: number): void {
        if (ttl <= 0) return; // TTL 0: saqlanmaydi
        this.entries.set(this.key(name, type), { value, expires: now + ttl });
      }

      // Negative javobni saqlaydi: TTL = min(SOA yozuvining TTL'i, SOA minimum maydoni).
      putNegative(name: string, type: string, soaTtl: number, soaMinimum: number, now: number): void {
        const ttl = Math.min(soaTtl, soaMinimum);
        if (ttl <= 0) return;
        this.entries.set(this.key(name, type), { value: null, expires: now + ttl });
      }

      // Yaroqli yozuv bo'lsa value va qolgan TTL'ni qaytaradi, aks holda undefined.
      get(name: string, type: string, now: number): Cached | undefined {
        const k = this.key(name, type);
        const e = this.entries.get(k);
        if (!e) return undefined;
        if (now >= e.expires) {
          this.entries.delete(k);
          return undefined;
        }
        return { value: e.value, ttlLeft: e.expires - now };
      }
    }

    const c = new DnsCache();
    c.put("api.example.com", "A", ["192.0.2.20"], 60, 0);
    console.log(JSON.stringify(c.get("api.example.com", "A", 10)));
    console.log(JSON.stringify(c.get("api.example.com", "A", 60)));
  solutionNotes: |
    - Kalitni bir joyda normallashtiring (`toLowerCase`, oxirgi nuqtani olib tashlash, tur uchun `toUpperCase`): DNS nomlari registrga bog'liq emas, `example.com.` va `example.com` bir nom.
    - Yozuv `expires = now + ttl` bilan saqlanadi, soat o'zgarmaydi. Qolgan TTL har `get` da hisoblanadi: shu sababli rekursiv resolver quyi keshlarga kamayib boruvchi TTL beradi.
    - Chegara: `now >= expires` bo'lganda yozuv yaroqsiz. `now = expires - 1` da `ttlLeft = 1` qaytadi.
    - Negative javob RFC 2308 bo'yicha `min(SOA TTL, minimum)` bilan saqlanadi va `value: null` bilan musbat javobdan farqlanadi: `undefined` ('kesh bo'sh, so'rash kerak') va `null` ('mavjud emas, so'ramaslik kerak') ikki xil holat.
    - `ttl <= 0` saqlanmasligi RFC 1035'dagi 'TTL 0 keshlanmaydi' qoidasi. Resolver uchun TTL'ga yuqori chegara qo'yish (RFC 2181 ruxsat beradi) bu mashqda talab qilinmaydi.
  checklist:
    - "Nom registr va oxirgi nuqtadan mustaqil normallashtirilgan"
    - "Qolgan TTL har get'da expires - now sifatida hisoblanadi"
    - "now >= expires bo'lsa undefined, now = expires - 1 da ttlLeft = 1"
    - "Negative TTL min(soaTtl, soaMinimum) va value null"
    - "TTL 0 yoki manfiy bo'lsa yozuv saqlanmaydi"
---

## Muammo

Payshanba kuni `api.example.com` ni yangi load balancer'ga o'tkazdingiz: A yozuvidagi IP'ni almashtirdingiz, tekshirdingiz, hamma joyda yangi manzil ko'rinadi. Lekin bir soat davomida loglarda eski serverga kelayotgan so'rovlar bor, ba'zi mijozlar xatoga uchrayapti, ba'zilari yo'q. Boshqa kuni yangi `yangi.example.com` hostini qo'shdingiz, kollega "ishlamayapti" deydi, sizda esa ishlayapti. Uchinchi holat: Node.js xizmati har so'rovda tashqi API'ga murojaat qiladi va p99 kechikishda DNS'ga o'nlab millisekund ketadi, nega, nima uchun hech qayerda saqlanmayapti?

Bu uchala holat DNS keshlashining turli yuzlari: yozuv qancha saqlanadi, kim saqlaydi, "yo'q" degan javob ham saqlanishi mumkinmi va kim saqlamaydi. Keshlash DNS'ning ishlashi uchun zarur: busiz har so'rov ildiz va TLD serverlarigacha borardi (66-dars), lekin undan keladigan eskirgan javoblar ham real production muammosi.

## Asosiy g'oya

### TTL nimani bildiradi

Har yozuvda 32 bitli **TTL** (time to live) maydoni bor. RFC 1035 uni "yozuv manbaga qayta murojaat qilinguncha keshlanishi mumkin bo'lgan vaqt oralig'i" deb ta'riflaydi. TTL 0 yozuv faqat joriy tranzaksiya uchun yaroqli, keshlanmasligi kerak. RFC 2181 TTL'ni 0 dan 2^31 - 1 gacha bo'lgan manfiy bo'lmagan son deb aniqlaydi va yuqori biti yoqilgan qiymatni 0 deb hisoblashni buyuradi. Shu RFC muhim nuqtani qo'shadi: TTL "maksimal yashash muddati", majburiy muddat emas, shuning uchun resolver o'ziga yuqori chegara qo'yishi mumkin.

Bir RRset ichidagi yozuvlar TTL'i bir xil bo'lishi kerak (RFC 2181): resolver to'plamning bir qismini keshlab, boshqa qismini yo'qotib qo'ymasligi uchun. Shu sabab `dig` javobida bir nom va tur uchun yozuvlar bir xil TTL bilan keladi.

### Kesh qatlamlari va kamayuvchi TTL

So'rov yo'lida bir necha kesh bo'lishi mumkin: ilova (brauzer, ba'zi kutubxonalar), operatsion tizim yoki lokal stub (masalan `systemd-resolved`), tashkilot yoki provayder resolver'i, ba'zan resolver oldidagi forwarder. Har bir kesh javobni shu qatlamda saqlaydi.

```mermaid
flowchart LR
    A["Ilova keshi (bo'lsa)"] --> B["Stub / OS keshi"]
    B --> C["Rekursiv resolver keshi"]
    C --> D["Autoritativ server"]
```

Kesh javob berganda yozuvga **qolgan** TTL'ni yozadi: resolver 300 TTL bilan olgan yozuvni 100 soniyadan keyin 200 bilan beradi. Aks holda har qatlam muddatni yana 300 ga cho'zardi va eskirish qatlamlar soniga ko'paytirilgan holda uzayardi. Autoritativ server esa doim to'liq TTL beradi. Resolver'dan olingan javobda TTL'ni qayta-qayta so'rab ko'rsangiz, u kamayib borishini ko'rasiz.

### Migratsiya va TTL

Autoritativ serverda yozuv o'zgargach, hech kim keshlarni tozalamaydi: eski yozuv har keshda o'z TTL'i tugaguncha yashaydi. Eng yomon holat: yozuv o'zgartirilishidan bir lahza oldin keshlangan bo'lsa, u TTL qadar eskiligicha qoladi, ya'ni TTL 3600 bo'lsa, bir soatgacha. RFC 1034 shu sababli o'zgarish oldindan ma'lum bo'lsa, TTL'ni avval kamaytirish, keyin qaytarishni tavsiya qiladi. Migratsiya tartibi:

1. O'zgartirishdan kamida eski TTL qadar oldin TTL'ni pasaytiring (masalan 3600 dan 300 ga).
2. Eski TTL o'tgach, hamma kesh qisqa TTL'li versiyani olgan bo'ladi. Endi IP'ni almashtiring: eskirish oynasi 300 soniya.
3. Barqarorlik tasdiqlangach TTL'ni qaytaring (qisqa TTL'ning narxi pastda).

### Negative caching

"Bu nom mavjud emas" degan javob ham keshlanadi. Aks holda mavjud bo'lmagan nomni so'rovchi (masalan xato yozilgan host yoki bot) har safar ildizgacha borardi. RFC 2308 ikki negative holatni ajratadi:

- **NXDOMAIN** (rcode "Name Error"): nom mavjud emas, ostidagi hech qanday tur uchun yozuv yo'q. Kalit: <nom, class>.
- **NODATA**: rcode NOERROR, javob bo'limi bo'sh, nom bor, lekin so'ralgan turda yozuv yo'q (masalan nomda A bor, AAAA yo'q). Kalit: <nom, tur, class>. NODATA uchun alohida rcode yo'q, uni javobdan aniqlash kerak.

Autoritativ server ikkala holatda ham authority bo'limiga zonaning **SOA** yozuvini qo'shishi shart: resolver negative TTL'ni undan oladi. Qoida: negative javob TTL'i SOA yozuvining o'z TTL'i va SOA `MINIMUM` maydonining kichigiga teng. 67-darsda aytilganidek, RFC 1035'da bu maydon boshqa ma'noga ega edi; RFC 2308 uni faqat negative caching uchun qoldirdi. Resolver SOA'ni keshlaydi va javobga qaytarganda uning TTL'ini ham kamaytirib beradi. SOA'siz kelgan negative javobni keshlash tavsiya etilmaydi.

Keshlanadigan yana bir holat server xatosi (`SERVFAIL`): RFC 2308 uni keshlashga ixtiyoriy ruxsat beradi, lekin 5 daqiqadan uzoq emas va kalit sifatida autoritativ server IP'sini ham qo'shish talab etiladi. Bu bitta buzuq serverning javobi boshqa serverlar orqali olinadigan to'g'ri javobni to'sib qo'ymasligi uchun.

RFC 2308 negative TTL uchun yuqori chegara tavsiya qiladi: musbat javob uchun chegaradan oshmasligi kerak va odatiy qiymat 1-3 soat, bir kundan uzun qiymatlar muammo tug'dirgan.

## Chuqurroq: serve-stale va resolver chegaralari

### Serve-stale (RFC 8767)

Kesh odatda muddati o'tgan yozuvni o'chiradi. Autoritativ serverlar DDoS yoki xato tufayli ishlamay qolsa, resolver yangilay olmaydi va foydalanuvchilar yaxshi eski ma'lumot o'rniga `SERVFAIL` oladi. RFC 8767 resolver'ga muddati o'tgan yozuvni **yangilash muvaffaqiyatsiz bo'lgandan keyin** berishga ruxsat beradi. Muhim tafsilotlar:

- stale javobdagi TTL 0 dan katta bo'lishi kerak, tavsiya qiymati 30 soniya: klientlar uni uzoq saqlamaydi;
- "client response timer" tavsiyasi 1.8 soniya: yangilash shu vaqtda tugamasa, javobga stale yozuv qo'shiladi (ko'p klient 2 soniyada taslim bo'ladi);
- "max stale timer" muddati o'tgan yozuvni qancha vaqt saqlash chegarasi, tavsiya 1-3 kun;
- ishlamayotgan serverlarga qayta murojaat oralig'i 30 soniyadan kam bo'lmasligi, 5 daqiqadan oshmasligi tavsiya qilinadi: resolver o'chgan serverni urib yubormasligi uchun.

Serve-stale yozuvning kechroq o'zgarishi xavfini xizmat uzluksizligiga almashtiradi. Bu resolver sozlamasi: sizning ilovangiz uni boshqarmaydi, lekin DNS provayder tanlaganda unda yoqilgan-yoqilmaganini bilish foydali.

### Resolver chegaralari va qo'shimcha keshlar

RFC 2181 resolver'ga TTL'ga yuqori chegara qo'yishga ruxsat beradi. Ilova ko'rgan haqiqiy muddat shu sababli yozuvdagi TTL'dan farq qilishi mumkin: o'z resolver'ingizning sozlamasini o'qib ishonch hosil qilasiz. Brauzer va ba'zi kutubxonalar o'z keshini yuritishi mumkin va uning muddati TTL'dan mustaqil bo'lishi mumkin. Shuning uchun "TTL o'tdi, lekin kimdir hali eski IP'da" holati real, TTL esa kafolatlangan chegara emas.

## Misol: negative javob, keshsiz Node va TTL jadvali

Avval negative javobning o'zi. Lokal zona serveridan (SOA TTL 3600, minimum 300) so'rovlar:

```bash
dig @127.0.0.1 -p 5367 +noall +comments +authority nope.example.com A
dig @127.0.0.1 -p 5367 +noall +comments +authority mail1.example.com AAAA
```

```text
;; Got answer:
;; ->>HEADER<<- opcode: QUERY, status: NXDOMAIN, id: 27983
;; flags: qr aa rd ra; QUERY: 1, ANSWER: 0, AUTHORITY: 1, ADDITIONAL: 1
;; OPT PSEUDOSECTION:
; EDNS: version: 0, flags:; udp: 1232
;; AUTHORITY SECTION:
example.com.		3600	IN	SOA	ns1.example.com. hostmaster.example.com. 2026121501 7200 900 1209600 300
;; Got answer:
;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 46940
;; flags: qr aa rd ra; QUERY: 1, ANSWER: 0, AUTHORITY: 1, ADDITIONAL: 1
;; OPT PSEUDOSECTION:
; EDNS: version: 0, flags:; udp: 1232
;; AUTHORITY SECTION:
example.com.		3600	IN	SOA	ns1.example.com. hostmaster.example.com. 2026121501 7200 900 1209600 300
```

Birinchi javob NXDOMAIN, ikkinchisi NOERROR bo'lib, ikkalasida ham javob bo'limi bo'sh va authority'da SOA bor. Shu javoblarning baytlarini laboratoriyada o'qib, resolver chiqaradigan negative TTL'ni hisoblaymiz:

```net run
// dig +noall +comments +authority bilan ko'rilgan NXDOMAIN javobining baytlari
const m = net.dns.decode(net.hex("d1de85830001000000010001046e6f7065076578616d706c6503636f6d0000010001076578616d706c6503636f6d000006000100000e10003d036e7331076578616d706c6503636f6d000a686f73746d6173746572076578616d706c6503636f6d0078c4291d00001c2000000384001275000000012c00002904d0000000000000"));
const soa = m.authority[0];
const d = soa.data as { minimum: number; serial: number };
console.log("rcode:", m.rcode, "| answers:", m.answers.length, "| authority:", m.authority.length);
console.log("SOA yozuvining TTL:", soa.ttl, "| SOA minimum maydoni:", d.minimum);
console.log("negative cache TTL = min(" + soa.ttl + ", " + d.minimum + ") =", Math.min(soa.ttl, d.minimum), "soniya");

// shu rcode=NOERROR, answers=0 bo'lsa NODATA: nom bor, lekin so'ralgan tur yo'q
const nodata = net.dns.decode(net.hex("d4b185800001000000010001056d61696c31076578616d706c6503636f6d00001c0001076578616d706c6503636f6d000006000100000e10003d036e7331076578616d706c6503636f6d000a686f73746d6173746572076578616d706c6503636f6d0078c4291d00001c2000000384001275000000012c00002904d0000000000000"));
console.log("mail1 AAAA so'rovi: rcode", nodata.rcode, "answers", nodata.answers.length);
const nsoa = nodata.authority[0].data as { minimum: number };
console.log("NODATA ham SOA bilan keladi: minimum", nsoa.minimum);
```

```text
rcode: NXDOMAIN | answers: 0 | authority: 1
SOA yozuvining TTL: 3600 | SOA minimum maydoni: 300
negative cache TTL = min(3600, 300) = 300 soniya
mail1 AAAA so'rovi: rcode NOERROR answers 0
NODATA ham SOA bilan keladi: minimum 300
```

SOA yozuvining TTL'i 3600, `minimum` maydoni 300, shuning uchun resolver bu javobni 300 soniya saqlaydi. NODATA javobi (`mail1.example.com` AAAA) bir xil sxemada: NOERROR, javob bo'sh, SOA bor. Ularni faqat rcode va savol turi bo'yicha ajratish mumkin.

Endi dastur darajasi. Quyidagi Node.js skripti `dns.lookup` (tizim resolver'i orqali) va `dns.Resolver.resolve4` (to'g'ridan-to'g'ri DNS protokoli, 71-darsda batafsil) bilan bir nomni qayta-qayta so'raydi:

```ts
import dns from "node:dns";
import { promisify } from "node:util";
const lookup = promisify(dns.lookup);
for (let i = 1; i <= 3; i++) {
  const r = await lookup("api.example.com", { all: true });
  console.log(`lookup #${i}:`, r.map((x) => x.address).join(", "));
}
const res = new dns.promises.Resolver();
res.setServers(["127.0.0.1"]);
for (let i = 1; i <= 2; i++) {
  const r = await res.resolve4("gateway.example.com", { ttl: true });
  console.log(`resolve4 #${i}:`, JSON.stringify(r));
}
```

Skript `l068` network namespace ichida, o'sha lokal zona serveri esa 53-portda ishga tushirilgan (namespace'ning `resolv.conf` fayli shu serverga ishora qiladi), server har so'rovni logga yozadi:

```bash
ip netns exec l068 python3 zona-server.py --port 53 2> server.log &
ip netns exec l068 node dns-demo.mjs
sort server.log | uniq -c
```

```text
lookup #1: 192.0.2.20, 192.0.2.21
lookup #2: 192.0.2.20, 192.0.2.21
lookup #3: 192.0.2.20, 192.0.2.21
resolve4 #1: [{"address":"192.0.2.20","ttl":60},{"address":"192.0.2.21","ttl":60}]
resolve4 #2: [{"address":"192.0.2.20","ttl":60},{"address":"192.0.2.21","ttl":60}]
      3 QUERY api.example.com A -> NOERROR an=3 au=0
      3 QUERY api.example.com AAAA -> NOERROR an=1 au=1
      2 QUERY gateway.example.com A -> NOERROR an=2 au=0
```

Uch `dns.lookup` serverga 6 so'rov berdi: har chaqiruvda A va AAAA. Ikki `resolve4` esa ikki so'rov. Ya'ni Node.js'ning o'zi hech narsani keshlamaydi (Node hujjati ham `dns.lookup` ni operatsion tizim vositasi, `dns.resolve*` ni to'g'ridan-to'g'ri DNS so'rovi deb ta'riflaydi). Bu muhitda tizim resolver'i ham kesh qilmadi, chunki namespace'da faqat `resolv.conf` bor. Real serverda `systemd-resolved`, `nscd` yoki klaster DNS'i oradagi qatlam bo'lishi mumkin, lekin ilova ichida kesh yo'q. Shuning uchun har yangi so'rovda DNS kechikishini ko'rsangiz, ulanishni qayta ishlatish (keep-alive, ulanish puli) birinchi chora: nom bir marta hal qilinadi, keyin ulanish ishlatiladi. `resolve4` javobida `ttl: 60` yozuvning TTL'ini beradi: o'z keshingizni yozsangiz, shu qiymatdan foydalaning.

Endi TTL tanlovining narxi. Yozuv `t = 0` da o'zgartirildi. 1000 ta resolver keshi har xil vaqtda to'lgan (eskirishga qolgan vaqt `[0, TTL)` da tekis taqsimlangan, bu model, real tarmoq o'lchovi emas). Qancha ulushi yangi IP'ni ko'rayapti:

```net run
// A yozuvi t=0 da yangi IP'ga o'zgartirildi. 1000 ta resolver'ning cache'i har xil vaqtda to'lgan,
// ya'ni eski yozuv qolgan muddat [0, TTL) oralig'ida tekis taqsimlangan.
function ulush(ttl: number, minutlar: number[], seed: number) {
  const rnd = net.prng(seed);
  const qolgan = Array.from({ length: 1000 }, () => rnd() * ttl); // eski yozuv tugashiga qolgan soniya
  return minutlar.map((m) => (qolgan.filter((q) => q <= m * 60).length / 10).toFixed(1) + "%");
}
const minutlar = [0, 1, 5, 15, 30, 60];
const rows = minutlar.map((m, i) => ({
  o_zgarishdan_keyin_min: m,
  "TTL 3600": ulush(3600, minutlar, 7)[i],
  "TTL 300": ulush(300, minutlar, 7)[i],
}));
net.table(rows);
```

```text
 o_zgarishdan_keyin_min | TTL 3600 | TTL 300
------------------------+----------+---------
 0                      | 0.0%     | 0.0%
 1                      | 1.9%     | 18.8%
 5                      | 7.5%     | 100.0%
 15                     | 22.0%    | 100.0%
 30                     | 46.0%    | 100.0%
 60                     | 100.0%   | 100.0%
```

TTL 300 da 5 daqiqada hamma yangi IP'da, TTL 3600 da esa yarmi 30 daqiqada ham eski yozuvni oladi. Shuning uchun migratsiyadan oldin TTL pasaytiriladi. Narxi: TTL 300 da autoritativ serverga so'rovlar chastotasining yuqori chegarasi TTL 3600 ga nisbatan 12 baravar katta (har resolver har yozuvni 12 marta tez-tez yangilashi mumkin).

### Mashq: TTL'ni hurmat qiladigan kesh

Yuqorida ko'rilgan qoidalarni kodda bajaring: kalit normallashuvi, qolgan TTL, muddat chegarasi va negative TTL.

```net run
type Cached = { value: string[] | null; ttlLeft: number }; // value null: negative javob (NXDOMAIN yoki NODATA)

class DnsCache {
  private entries = new Map<string, { value: string[] | null; expires: number }>();

  // Musbat javobni saqlaydi. ttl soniyada, now - joriy vaqt (soniya).
  put(name: string, type: string, value: string[], ttl: number, now: number): void {
    // TODO: kalit nomning kichik harflaridagi shakli + tur; expires = now + ttl
    this.entries.set(name + "/" + type, { value, expires: now + ttl });
  }

  // Negative javobni saqlaydi: TTL = min(SOA yozuvining TTL'i, SOA minimum maydoni).
  putNegative(name: string, type: string, soaTtl: number, soaMinimum: number, now: number): void {
    // TODO
  }

  // Yaroqli yozuv bo'lsa value va qolgan TTL'ni qaytaradi, aks holda undefined.
  get(name: string, type: string, now: number): Cached | undefined {
    const e = this.entries.get(name + "/" + type);
    if (!e) return undefined;
    // TODO: muddati o'tgan bo'lsa undefined; ttlLeft = expires - now
    return { value: e.value, ttlLeft: 0 };
  }
}

const c = new DnsCache();
c.put("api.example.com", "A", ["192.0.2.20"], 60, 0);
console.log(JSON.stringify(c.get("api.example.com", "A", 10)));
console.log(JSON.stringify(c.get("api.example.com", "A", 60)));
```

```net test
check("qolgan TTL kamayadi", () => {
  const c = new DnsCache();
  c.put("shop.example.com", "A", ["198.51.100.7"], 300, 100);
  const r = c.get("shop.example.com", "A", 160);
  return r?.ttlLeft === 240 && r.value?.[0] === "198.51.100.7";
});
check("TTL tugagach yozuv chiqmaydi", () => {
  const c = new DnsCache();
  c.put("shop.example.com", "A", ["198.51.100.7"], 300, 100);
  return c.get("shop.example.com", "A", 399)?.ttlLeft === 1 && c.get("shop.example.com", "A", 400) === undefined;
});
check("nom registrga va oxirgi nuqtaga bog'liq emas", () => {
  const c = new DnsCache();
  c.put("Shop.Example.COM.", "a", ["198.51.100.7"], 60, 0);
  return c.get("shop.example.com", "A", 1)?.ttlLeft === 59;
});
check("negative TTL = min(SOA TTL, minimum): minimum kichik", () => {
  const c = new DnsCache();
  c.putNegative("yangi.example.com", "A", 3600, 300, 0);
  const r = c.get("yangi.example.com", "A", 299);
  return r !== undefined && r.value === null && r.ttlLeft === 1 && c.get("yangi.example.com", "A", 300) === undefined;
});
check("negative TTL = min(SOA TTL, minimum): SOA TTL kichik", () => {
  const c = new DnsCache();
  c.putNegative("yangi.example.com", "A", 30, 900, 0);
  return c.get("yangi.example.com", "A", 29)?.value === null && c.get("yangi.example.com", "A", 30) === undefined;
});
check("TTL 0 saqlanmaydi", () => {
  const c = new DnsCache();
  c.put("shop.example.com", "A", ["198.51.100.7"], 0, 5);
  return c.get("shop.example.com", "A", 5) === undefined;
});
```

## Qachon qo'llamaslik kerak

**Doim past TTL.** TTL 30 yoki 60 qo'yish "hamma narsani tez o'zgartirish" uchun jozibali, lekin autoritativ serverga yuk va har yangilanishda kechikish qo'shadi. Autoritativ server ishlamay qolsa, qisqa TTL'li yozuvlar tezda eskiradi, ya'ni serve-stale bo'lmasa uzilish sezilarli bo'ladi. Barqaror yozuvlarga uzun TTL (soatlar), o'zgaradiganlariga qisqasini qo'ying.

**TTL'ni failover mexanizmi deb o'ylash.** TTL 60 bilan DNS orqali failover qilish ishonchsiz: ba'zi klient va resolver TTL'dan uzoqroq saqlashi mumkin, brauzerlar va kutubxonalar o'z keshini yuritishi mumkin, ulanish puli esa DNS'ni qayta so'ramaydi. Haqiqiy failover uchun load balancer yoki anycast ishlating (92-94-darslar), DNS'ni yagona mexanizm qilmang.

**Negative caching'ni unutish.** Yangi nom deploy qilishdan oldin kimdir uni so'ragan bo'lsa (health check, avtomatik tekshiruv), NXDOMAIN keshlanadi. SOA `minimum` katta (3600 yoki 86400) bo'lsa, yangi host uzoq vaqt ko'rinmaydi. Zona yaratishda `minimum` ni 300 yoki shu atrofda qo'ying, RFC 2308 ham bir kundan uzun qiymatni tavsiya etmaydi.

**Keshni tozalashga umid qilish.** Resolver keshini "flush" qilish faqat sizning resolver'ingizga ta'sir qiladi, boshqa minglab resolver'ga emas. Autoritativ tomondan keshni majburan tozalash vositasi yo'q.

**O'z DNS keshingizni TTL'siz yozish.** Ilovada bir marta hal qilingan manzilni abadiy saqlash (yoki Map'ga solib qo'yish) migratsiyadan keyin eski serverga so'rov yuborishning ko'p uchraydigan sababi. Kesh yozsangiz, TTL'ni hurmat qiling (yuqoridagi mashq).

## Production'da

- **TTL'ni ko'rish.** `dig +noall +answer example.com A` resolver'dan olingan javobda qolgan TTL'ni, autoritativ serverdan (`dig @ns1... +norecurse`) to'liq TTL'ni beradi. Ikkalasini solishtirsangiz keshdagi yoshni bilasiz.
- **Resolver farqi.** Bir nomni bir necha resolver'dan so'rang (`dig @resolver1`, `@resolver2`): migratsiya paytida qaysi biri hali eskisini bergani ko'rinadi.
- **Negative javoblar.** `status: NXDOMAIN` yoki NOERROR bilan bo'sh javobdagi SOA TTL'i va `minimum` ni tekshiring: deploy'dan keyin yangi nom nega ko'rinmayotganini shu tushuntiradi.
- **Ilova.** DNS vaqtini o'lchang (Node'da `dns.lookup` atrofida vaqt, yoki `curl -w '%{time_namelookup}'` bilan). Har so'rovda sezilarli bo'lsa, ulanish puli va keep-alive'ni tekshiring yoki ilovada TTL'ga mos kesh qo'shing.
- **Migratsiya.** Eski TTL qadar oldin TTL'ni pasaytiring, almashtiring, eski serverni TTL'dan uzoqroq ishlatib turing (ba'zi klientlar TTL'dan uzoq saqlashi mumkin), keyin o'chiring.
- **Kubernetes.** Klaster ichidagi DNS alohida qatlam: `ndots` va search domain bilan bog'liq muammolar 71-darsda.

## Xulosa

- TTL yozuvni keshlash muddati: o'zgartirishdan keyin hech kim keshni tozalamaydi, shuning uchun eskirish oynasi TTL'ga teng. Migratsiyadan oldin TTL'ni eski TTL qadar oldin pasaytiring.
- Kesh javobda qolgan TTL'ni beradi (kamayib boradi), shunda qatlamlar yozuvni asl TTL'dan uzoq saqlamaydi. TTL kafolatlangan emas: resolver va ilovalar uni qisqartirishi yoki o'z keshini yuritishi mumkin.
- Negative javoblar (NXDOMAIN, NODATA) ham keshlanadi: TTL = min(SOA TTL, SOA minimum). NXDOMAIN nom uchun, NODATA <nom, tur> uchun; SERVFAIL ixtiyoriy va 5 daqiqadan oshmaydi.
- Serve-stale (RFC 8767) autoritativ server uzilganda yangilash muvaffaqiyatsiz bo'lgach muddati o'tgan yozuvni qisqa TTL (tavsiya 30 soniya) bilan beradi.
- Node.js'da `dns.lookup` va `dns.resolve*` keshsiz: har chaqiruv resolver'ga boradi. Ulanishni qayta ishlating yoki TTL'ga mos kesh yozing.
- O'lchash: `dig` bilan resolver va autoritativ TTL'larini solishtiring, deploy'dan keyin negative javobning SOA `minimum`'ini tekshiring.
