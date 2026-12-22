---
n: 65
slug: dns-xabar
title: "DNS xabari bayt-bayt: header, question, RR, name compression"
summary: "DNS xabarining tuzilishi: 12 baytli header va uning bayroqlari, question va resource record formati, label ketma-ketligi sifatida nom va 14 bitli siqish ko'rsatkichi (name compression), TC bayrog'i va 512 bayt chegarasi, EDNS(0) OPT yozuvi, TCP'da 2 baytli uzunlik. Lokal UDP serverga yuborilgan haqiqiy dig so'rovi va javobi tcpdump bilan ushlanadi va net kutubxonasida bayt-bayt o'qiladi, siqish ko'rsatkichlari xaritasi chiqariladi. Mashqda siqilgan nomni o'qiydigan parser yoziladi: ko'rsatkich zanjiri, aylanish va noto'g'ri baytlardan himoya bilan."
duration: 50
sources:
  - id: rfc1035
    note: "2.3.4 (label 63, nom 255, UDP 512 bayt), 4.1.1 (header va bayroqlar), 4.1.2-4.1.3 (question va RR formati), 4.1.4 (message compression), 4.2.1-4.2.2 (UDP va TCP'da uzatish, 2 baytli uzunlik)"
  - id: rfc6891
    note: "6.1.2 va 6.1.3 (OPT yozuvi: CLASS = UDP payload o'lchami, TTL ichida extended RCODE, versiya va DO), 6.2.3 (512 dan kichik qiymat 512 deb olinadi), 6.2.5 (4096 boshlang'ich nuqta sifatida)"
  - id: rfc3596
    note: "AAAA yozuvi: tur kodi 28, 128 bitli manzil RDATA'da 16 bayt; ip6.arpa nibble tartibi"
quiz:
  - q: "Javob xabari header'i `cb bd 84 00 00 01 00 02 00 00 00 03` bilan boshlanadi. Bu javobda nima bor?"
    options:
      - "Bu javob emas, so'rov: QR bayrog'i 0, sanagichlar esa so'ralgan yozuvlar soni"
      - "AA=1, RD=0 javob: 1 question, 2 answer, 0 authority, 3 additional"
      - "Truncated javob (TC=1, buni 0x84 ko'rsatadi): 1 question, 2 answer, 3 additional"
      - "Rekursiv resolver javobi (RA=1): 1 question, 0 answer, 2 authority, 3 additional"
    answer: 1
    explain: "Ikkinchi so'z 0x8400: 1000 0100 0000 0000. Eng yuqori bit QR=1 (javob), AA biti (1 << 10) yoqilgan, RD (1 << 8) va RA (1 << 7) nol, RCODE=0. 0x84 ni 'TC' deb o'qish xato: TC biti 1 << 9 (0x0200). Sanagichlar 0001, 0002, 0000, 0003: ya'ni question 1, answer 2, authority 0, additional 3."
  - q: "Javobdagi RR nomi o'rnida `c0 0c` ikki bayti turibdi. U nimani anglatadi?"
    options:
      - "12 baytli label: 0x0c uning uzunligi, 0xc0 esa nomning birinchi belgisi hisoblanadi"
      - "Nom bu RR'da tushirib qoldirilgan va u to'g'ridan-to'g'ri oldingi RR'dan olinadi"
      - "Xabarning qolgan qismi zlib bilan siqilgan, 0x0c esa siqish darajasini bildiradi"
      - "Siqish ko'rsatkichi: nom xabar boshidan 12-bayt offset'idagi joydan o'qib olinadi"
    answer: 3
    explain: "Label uzunligi baytining yuqori ikki biti 11 bo'lsa, bu uzunlik emas, ko'rsatkich: 0xc00c = 11 | 00 0000 0000 1100, offset 12 (header'dan keyingi birinchi bayt, odatda question nomi). Nom uzunligi 63 dan oshmaydi, shuning uchun 0xc0 uzunlik bo'la olmaydi. 'Oldingi RR'dan olinadi' degan qoida yo'q: ko'rsatkich aniq offset beradi. DNS xabarida umumiy siqish yo'q, faqat nomlar siqiladi."
  - q: "Servis `dig +noedns` bilan 700 baytlik TXT javobni so'radi: javobda `tc` bayrog'i yoqilgan, answer bo'sh. Nega va nima qilish kerak?"
    options:
      - "EDNS'siz UDP javobi 512 baytdan oshmaydi: klient TCP'da qayta so'rasin, tcp/53 ochiq bo'lsin"
      - "Server xatosi: TC faqat DNSSEC javoblarida qo'yiladi, DNSSEC'ni o'chirish kerak"
      - "Bu server TXT yozuvini UDP'da bermaydi: o'rniga boshqa yozuv turini so'rash kerak"
      - "Javob yo'lda yo'qolgan: TC timeout'ni bildiradi, UDP'da qayta so'rash kifoya"
    answer: 0
    explain: "RFC 1035 4.2.1: UDP xabari 512 baytdan oshmaydi, oshsa TC qo'yiladi va klient TCP'da qayta so'raydi (4.2.2: har xabar 2 baytli uzunlik bilan boshlanadi). EDNS'da OPT yozuvi katta chegara e'lon qiladi (6.2.5 4096 ni boshlang'ich nuqta sifatida tilga oladi), lekin yo'lda katta UDP paketlar tushib qolsa, baribir TCP'ga qaytish kerak. TC xato emas va timeout emas: bu 'to'liq javob sig'madi' signali."
  - q: "Xabar uzunligi 20000 bayt. Nomlar siqilganda, 15000-offsetdagi nomga ko'rsatkich bera olamizmi?"
    options:
      - "Ha: ko'rsatkichning 16 biti to'liq offset, shuning uchun 65535 gacha yetadi"
      - "Yo'q: ko'rsatkich faqat question bo'limidagi birinchi nomga ko'rsata oladi"
      - "Yo'q: ko'rsatkichda offset uchun 14 bit bor, ko'pi bilan 16383 gacha yetadi"
      - "Ha, lekin faqat TCP'da, chunki UDP xabarida offset 512 baytdan oshmaydi"
    answer: 2
    explain: "Ko'rsatkich 2 bayt, yuqori 2 bit '11' belgisi, qolgan 14 bit offset: eng ko'pi 16383. Katta (masalan TCP orqali zona uzatish) xabarlarda 16383 dan keyingi nomlar siqilmaydi. 'Faqat header'dagi nomga' degan cheklov yo'q: ko'rsatkich xabarning istalgan oldingi nomiga (RDATA ichidagiga ham) ko'rsata oladi. Offset TCP'da ham 14 bit."
  - q: "Parser'ingiz nomni o'qiyotib offset 40 da `c0 28` ni uchratdi (ya'ni offset 40 ga ko'rsatadi). Nima qilish kerak?"
    options:
      - "Ko'rsatkichga ergashish: offset 40 xabar ichida, demak bu odatiy siqish holati"
      - "Rad etish: ko'rsatkich o'ziga qaytyapti, ergashilsa cheksiz sikl bo'ladi"
      - "Offset 40 dan boshlab nomni 63 bayt bilan cheklab, oddiy label sifatida o'qish"
      - "Ko'rsatkichni e'tiborsiz qoldirib, shu joygacha o'qilgan nomni to'liq deb olish"
    answer: 1
    explain: "RFC 1035 4.1.4 ko'rsatkich oldingi nomga ko'rsatishini aytadi. O'zini ko'rsatuvchi yoki orqaga qaytadigan zanjir aylana hosil qiladi: ishonchsiz tarmoqdan kelgan xabarni parse qilayotgan dastur uchun bu cheksiz sikl. Yo'l: ko'rsatkich joriy pozitsiyadan qat'iy kichik offsetga ko'rsatishini talab qilish yoki ko'rilgan offsetlarni eslab qolish. Ko'r-ko'rona ergashish xavfli, e'tiborsiz qoldirish esa noto'g'ri nom beradi."
  - q: "NS yozuvining RDLENGTH qiymati 6, RDATA baytlari `03 6e 73 31 c0 0c`. RDLENGTH nega 6, 16 emas (`ns1.example.com.` to'liq yozilsa 17 bayt bo'lardi)?"
    options:
      - "RDLENGTH xabardagi siqilgan baytlarni sanaydi: 4 baytli 'ns1' va 2 baytli ko'rsatkich"
      - "RDLENGTH birinchi label va uning uzunlik baytini sanaydi, ko'rsatkich kirmaydi"
      - "Server xato hisoblagan: parser ochilgan uzunlikni o'zi hisoblab, tuzatishi kerak"
      - "RDLENGTH nomli RDATA'da e'tiborga olinmaydi: parser nolinchi baytgacha o'qiydi"
    answer: 0
    explain: "RFC 1035 4.1.4: RDATA ichidagi nom siqilgan bo'lsa, RDLENGTH xabardagi (siqilgan) baytlarni sanaydi. Natija 4 + 2 = 6. Shuning uchun RDATA ni boshqa xabarga ko'chirish yoki alohida saqlash mumkin emas: ichidagi ko'rsatkich faqat shu xabarning offsetlariga tegishli. Parser RDATA oxirini RDLENGTH bo'yicha topadi, nolinchi baytga qarab emas."
  - q: "AAAA so'rovi 56 bayt, javobi 72 bayt (1 ta AAAA yozuvi + OPT). Javobdagi answer RR necha bayt?"
    options:
      - "16 bayt: answer RR faqat manzildan iborat"
      - "34 bayt: nom 17, sobit maydonlar 10, manzil 16, minus 9"
      - "28 bayt: nom ko'rsatkichi 2, sobit maydonlar 10, IPv6 manzil 16"
      - "43 bayt: nom to'liq (17), maydonlar 10, manzil 16"
    answer: 2
    explain: "Header 12, question 21 (nom 17 + tur va class 4) = 33 bayt. OPT yozuvi 11 bayt (nom 1, tur 2, class 2, TTL 4, RDLENGTH 2, RDATA yo'q). Qolgan 72 - 33 - 11 = 28 bayt answer RR: ko'rsatkich 2 + 10 baytli sobit qism (tur, class, TTL, RDLENGTH) + 16 baytli IPv6 manzil. Nom to'liq yozilganida RR 17 + 10 + 16 = 43 bayt bo'lardi: siqish 15 bayt tejaydi."
task:
  title: "Siqilgan nomni o'qiydigan parser"
  prompt: |
    `readName(msg, offset)` funksiyasini yozing. U DNS xabarining `offset` joyidan boshlanadigan nomni o'qiydi va `{ name, next }` qaytaradi: `name` - nuqta bilan tugaydigan to'liq nom (root uchun `"."`), `next` - nom **shu joyda** tugagan keyingi bayt offseti (ko'rsatkichga duch kelsa, ko'rsatkichning ikkinchi baytidan keyingi offset, ergashib borgan joydan emas).

    - Oddiy label: birinchi bayt uzunlik (1-63), keyin shuncha bayt; nom `0` bayt bilan tugaydi.
    - Ko'rsatkich: birinchi baytning yuqori ikki biti `11`; ko'rsatkich 14 bitli offsetga ko'rsatadi va nom o'sha joydan davom etadi (label'lardan keyin ham kelishi mumkin).
    - Ko'rsatkich faqat joriy joydan **oldingi** offsetga ko'rsatishi kerak. Aks holda (o'ziga, oldinga, aylanma) `Error` tashlang. Xabar tugab qolsa yoki label uzunligining yuqori ikki biti `01` yoki `10` bo'lsa ham `Error`.
    - Natija `net.dns.readName(msg, offset)` bilan bir xil bo'lishi kerak.
  lang: ts
  starter: |
    // dig +norec @127.64.0.3 example.com NS javobining DNS qismi (header'dan boshlab)
    const response = net.hex(`
      cf be 84 00 00 01 00 02 00 00 00 03 07 65 78 61 6d
      70 6c 65 03 63 6f 6d 00 00 02 00 01 c0 0c 00 02
      00 01 00 00 0e 10 00 06 03 6e 73 31 c0 0c c0 0c
      00 02 00 01 00 00 0e 10 00 06 03 6e 73 32 c0 0c
      c0 29 00 01 00 01 00 00 0e 10 00 04 7f 40 00 03
      c0 3b 00 01 00 01 00 00 0e 10 00 04 7f 40 00 04
      00 00 29 04 d0 00 00 00 00 00 00
    `);

    function readName(msg: Uint8Array, offset: number): { name: string; next: number } {
      // TODO: label'larni o'qing; 11xxxxxx bayt uchrasa ko'rsatkichga ergashing;
      // next - nom shu joyda tugagan offset (ko'rsatkich bo'lsa, ko'rsatkichdan keyingi).
      const labels: string[] = [];
      let pos = offset;
      while (msg[pos] !== 0 && (msg[pos] & 0xc0) === 0) {
        labels.push(net.ascii(msg.subarray(pos + 1, pos + 1 + msg[pos])));
        pos += 1 + msg[pos];
      }
      return { name: labels.join(".") + ".", next: pos + 1 };
    }

    console.log(readName(response, 12)); // question nomi
    console.log(readName(response, 41)); // 1-NS yozuvining RDATA'si
  solution: |
    // dig +norec @127.64.0.3 example.com NS javobining DNS qismi (header'dan boshlab)
    const response = net.hex(`
      cf be 84 00 00 01 00 02 00 00 00 03 07 65 78 61 6d
      70 6c 65 03 63 6f 6d 00 00 02 00 01 c0 0c 00 02
      00 01 00 00 0e 10 00 06 03 6e 73 31 c0 0c c0 0c
      00 02 00 01 00 00 0e 10 00 06 03 6e 73 32 c0 0c
      c0 29 00 01 00 01 00 00 0e 10 00 04 7f 40 00 03
      c0 3b 00 01 00 01 00 00 0e 10 00 04 7f 40 00 04
      00 00 29 04 d0 00 00 00 00 00 00
    `);

    function readName(msg: Uint8Array, offset: number): { name: string; next: number } {
      const labels: string[] = [];
      let pos = offset;
      let next = -1; // birinchi ko'rsatkichdan yoki yakuniy nol baytdan keyingi joy
      for (;;) {
        if (pos >= msg.length) throw new Error("xabar nom tugamasdan tugadi");
        const b = msg[pos];
        if (b === 0) {
          if (next < 0) next = pos + 1;
          break;
        }
        if ((b & 0xc0) === 0xc0) {
          if (pos + 1 >= msg.length) throw new Error("ko'rsatkich uzilib qoldi");
          const target = ((b & 0x3f) << 8) | msg[pos + 1];
          if (target >= pos) throw new Error("ko'rsatkich oldingi joyga ko'rsatmayapti");
          if (next < 0) next = pos + 2;
          pos = target;
          continue;
        }
        if ((b & 0xc0) !== 0) throw new Error("noma'lum label turi");
        if (pos + 1 + b > msg.length) throw new Error("label xabardan tashqarida");
        labels.push(net.ascii(msg.subarray(pos + 1, pos + 1 + b)));
        pos += 1 + b;
      }
      return { name: labels.length ? labels.join(".") + "." : ".", next };
    }

    console.log(readName(response, 12)); // question nomi
    console.log(readName(response, 41)); // 1-NS yozuvining RDATA'si
  solutionNotes: |
    - Ikkita pozitsiya kerak: `pos` (hozir o'qilayotgan joy) va `next` (nom xabarning asosiy oqimida qayerda tugagani). Birinchi ko'rsatkichga duch kelganda `next` ni `pos + 2` ga qo'yamiz va qayta o'zgartirmaymiz: keyingi RR shu joydan boshlanadi, ko'rsatkich ko'rsatgan joydan emas.
    - Ko'rsatkich 14 bit: `((b & 0x3f) << 8) | keyingiBayt`. Yuqori ikki bit `11` bo'lsa ko'rsatkich; `01` va `10` RFC 1035 bo'yicha band, rad etiladi.
    - Aylanishdan himoya: `target < pos` sharti. Ko'rsatkich faqat orqaga ketsa, `pos` har ko'rsatkichda qat'iy kamayadi va sikl albatta tugaydi, ko'rilgan offsetlar to'plami yoki hisoblagich kerak emas. Bu RFC'dagi 'oldingi nom' ta'rifiga mos keladi.
    - Chegara tekshiruvlari: uzilgan xabar, xabardan tashqariga chiqadigan label. Tashqaridan kelgan baytlar bilan ishlaydigan parser har indeksni tekshiradi.
    - Root nomi bitta nol bayt: label'lar bo'sh, natija `"."`.
  checklist:
    - "Label'lar o'qiladi va nuqta bilan birlashtiriladi, natija nuqta bilan tugaydi (root uchun '.')"
    - "Ko'rsatkichga ergashiladi, label'dan keyin kelgan ko'rsatkich ham ishlaydi"
    - "next birinchi ko'rsatkichdan keyingi offset (ergashilgan joydan emas)"
    - "Oldinga yoki o'ziga ko'rsatuvchi ko'rsatkich va uzilgan xabar Error beradi"
---

## Muammo

Servisingiz tashqi to'lov provayderining API'siga `ETIMEDOUT` oladi, lekin faqat ba'zi serverlarda. `dig` bilan tekshiradigan bo'lsangiz, oddiy A so'rov ishlaydi. Muammo matn yozuvli (TXT) so'rovda: javob 512 baytdan katta, firewall esa 53-portdagi TCP'ni to'sgan. Yoki boshqa holat: DNS paketini o'qiydigan o'z kodingiz (monitoring agenti, DNS proksi, `dgram` bilan yozilgan tekshiruvchi) ba'zi javoblarda xato nom chiqaradi yoki cheksiz aylanib qoladi.

Bu muammolarni `dig` chiqishiga qarab hal qilib bo'lmaydi: `dig` xabarni sizga tayyor matn qilib ko'rsatadi. Xabar tarmoqda aslida nima ko'rinishida yuradi? Nega javob so'rovdan 16 bayt emas, 72 bayt? Nom `example.com` ikkinchi marta yozilganda uning o'rnida nega ikki bayt turadi? `tc` bayrog'i nimani anglatadi va nega bu birdaniga TCP trafigini keltirib chiqaradi? Bu darsda xuddi shu savollarga baytlar bilan javob beramiz. Zonalar va delegation 64-darsda, bu xabarlar ketma-ketligi (resolve) 66-darsda ko'riladi.

## Asosiy g'oya

DNS xabari ikki yo'nalishda ham (so'rov va javob) bir xil tuzilishga ega: bitta 12 baytli header va to'rtta bo'lim, har bir bo'lim yozuvlar ro'yxati.

```mermaid
graph LR
    H["Header (12 bayt)"] --> Q["Question"]
    Q --> A["Answer"]
    A --> AU["Authority"]
    AU --> AD["Additional"]
```

Header'dagi to'rtta sanagich har bo'limda nechta yozuv borligini aytadi. So'rovda odatda faqat question bo'ladi (va EDNS bo'lsa additional'da bitta OPT yozuvi), javobda qolgan bo'limlar to'ladi. Uzunlik maydoni yo'q: xabar UDP datagramma sifatida uzatiladi va uning chegarasi datagramma chegarasi (UDP o'zi 37-darsda).

### Header

| Offset | Uzunlik | Maydon | Ma'no |
|--------|---------|--------|-------|
| 0 | 2 | ID | so'rovni tanlaydi, javobda aynan nusxalanadi |
| 2 | 2 | bayroqlar | QR, Opcode, AA, TC, RD, RA, AD, CD, RCODE |
| 4 | 2 | QDCOUNT | question soni |
| 6 | 2 | ANCOUNT | answer yozuvlari soni |
| 8 | 2 | NSCOUNT | authority yozuvlari soni |
| 10 | 2 | ARCOUNT | additional yozuvlari soni |

Bayroqlar so'zi (RFC 1035 4.1.1) bit-bit: yuqoridan pastga `QR` (0 so'rov, 1 javob), `Opcode` (4 bit, 0 oddiy so'rov), `AA` (authoritative javob), `TC` (qisqartirilgan), `RD` (rekursiya so'ralgan), `RA` (rekursiya mavjud), bitta zahira bit, `AD`, `CD` (DNSSEC uchun, 69-darsda batafsil) va `RCODE` (4 bit). RFC 1035 da uchta bit zahirada edi; DNSSEC ulardan ikkitasini `AD` va `CD` uchun band qildi. `AD` ni so'rovda ham qo'yish mumkin (RFC 6840 5.7): shunda klient javobdagi `AD` ma'nosini tushunishini bildiradi. `dig` standart bo'yicha shunday qiladi, shuning uchun uning so'rovida bayroqlar so'zi `0x0020`.

`RCODE` natijani beradi: 0 `NOERROR`, 1 `FORMERR`, 2 `SERVFAIL`, 3 `NXDOMAIN` (nom yo'q, faqat authoritative serverdan ma'noli), 4 `NOTIMP`, 5 `REFUSED`. ID so'rov va javobni bog'laydi; uning yetarlicha tasodifiy bo'lishi xavfsizlik uchun muhim (72-darsda batafsil).

### Question va resource record

Question yozuvi uch maydon: `QNAME` (nom), `QTYPE` (tur: A=1, NS=2, AAAA=28 va hokazo, RFC 3596 AAAA ni 28 deb belgilaydi) va `QCLASS` (deyarli har doim IN=1). **Resource record** (RR) esa oltita maydon:

| Maydon | Uzunlik | Ma'no |
|--------|---------|-------|
| NAME | o'zgaruvchan | egasi nom |
| TYPE | 2 | yozuv turi |
| CLASS | 2 | odatda 1 (IN) |
| TTL | 4 | kesh vaqti, soniya (68-darsda batafsil) |
| RDLENGTH | 2 | RDATA uzunligi |
| RDATA | RDLENGTH | turga bog'liq: A uchun 4 bayt, AAAA uchun 16 bayt, NS uchun nom |

RDLENGTH tufayli parser noma'lum turdagi yozuvni RDATA'ni o'qimasdan o'tkazib yubora oladi. Har tur ma'nosi 67-darsda.

### Nom: label'lar ketma-ketligi

Nom matn emas, **label** ketma-ketligi: har label oldida bitta uzunlik bayti, nom nolinchi bayt bilan tugaydi. `www.example.com` shunday yoziladi:

```text
03 77 77 77  07 65 78 61 6d 70 6c 65  03 63 6f 6d  00
 3  w  w  w   7  e  x  a  m  p  l  e   3  c  o  m  end
```

Nuqtalar baytda yo'q: ularning o'rnini uzunlik baytlari bosadi. Label'ning uzunligi 63 gacha va butun nom 255 baytgacha (RFC 1035 2.3.4). Uzunlik 63 dan oshmagani uchun uzunlik baytining yuqori ikki biti doim `00`: shu ikki bit boshqa maqsadga ishlatiladi.

### Name compression

Javobda bir xil nom ko'p marta takrorlanadi: question'da `example.com`, answer'dagi har RR egasi sifatida `example.com`, NS yozuvlarining RDATA'sida `ns1.example.com`. UDP xabari kichik bo'lishi kerak, shuning uchun RFC 1035 4.1.4 siqishni belgilaydi: nom oxirini oldingi nomga **ko'rsatkich** bilan almashtirish mumkin. Ko'rsatkich 2 bayt: yuqori ikki bit `11`, qolgan 14 bit xabar boshidan (ID maydonining birinchi baytidan) hisoblangan offset. `c0 0c` shuni bildiradi: `11` + offset `12` (header'dan keyingi birinchi bayt, ya'ni question nomi).

Nom shu uch shakldan biri bo'ladi: label'lar nol bilan tugagan, yoki faqat ko'rsatkich, yoki label'lar va oxirida ko'rsatkich (`ns1` + `c0 0c` = `ns1.example.com`). Parser siqilgan nomlarni tushunishi shart, yuboruvchi esa siqmasligi ham mumkin (xabar kattaroq bo'ladi).

## Chuqurroq: o'lcham, UDP, TCP va EDNS

### 512 bayt, TC va TCP

RFC 1035 4.2.1 bo'yicha UDP orqali yuboriladigan DNS xabari 512 baytdan oshmaydi. Javob sig'masa, server uni qisqartiradi va `TC` bayrog'ini qo'yadi: klient shundan keyin so'rovni **TCP**da qaytaradi. TCP'da har xabar oldida 2 baytli uzunlik maydoni bor (4.2.2): uzunlik shu 2 baytning o'zini hisobga olmaydi. 512 chegarasi ko'p yozuvli javoblar uchun tor edi, shuning uchun EDNS(0) paydo bo'ldi.

### EDNS(0) va OPT

RFC 6891 yangi xabar formati yaratmadi: u additional bo'limiga bitta "soxta" yozuv (**OPT**) qo'shadi va header o'zgarmaydi. OPT maydonlari oddiy RR maydonlarini boshqacha ishlatadi:

| Maydon | OPT'da ma'nosi |
|--------|----------------|
| NAME | 0 (root), 1 bayt |
| TYPE | 41 |
| CLASS | yuboruvchi qabul qila oladigan UDP payload o'lchami |
| TTL | 4 baytga: extended RCODE (8 bit), versiya (8 bit), `DO` bayrog'i va zahira bitlar |
| RDATA | `{kod, uzunlik, qiymat}` variantlari |

512 dan kichik e'lon qilingan o'lcham 512 deb olinadi (6.2.3). RFC boshlang'ich nuqta sifatida 4096 ni tilga oladi (6.2.5), lekin `dig` 9.18 laboratoriyada 1232 e'lon qildi (quyida ko'rasiz). Bu e'lon qilingan qabul qilish o'lchami: yo'lda katta UDP paketlar fragmentatsiyaga uchrab yo'qolishi mumkin (20-darsda batafsil), shuning uchun amalda klientlar tanlangan chegarani past ushlaydi. Bir xabarda faqat bitta OPT bo'ladi.

### Nega nomlar siqiladi, boshqa narsalar emas

Siqish faqat nomlarda bajariladi. RFC 3597 (4-bo'lim) RDATA ichidagi nomlarni faqat RFC 1035 da ta'riflangan turlarda siqishga ruxsat beradi; boshqa turlarda siqish taqiqlangan, chunki RDATA ni tanimagan yozuv sifatida boshqa xabarga ko'chirsa ko'rsatkichlar buziladi. Muhim qoida: RDATA ichidagi nom siqilgan bo'lsa, RDLENGTH siqilgan baytlarni sanaydi (4.1.4). Shuning uchun xabarni qismlarga bo'lib bo'lmaydi: ko'rsatkichlar shu xabar offsetlariga bog'langan.

Ko'rsatkichdagi 14 bit offsetni 16383 bilan cheklaydi: katta xabarda (zona uzatish) undan keyingi nomlarni siqib bo'lmaydi. Parser tomonda eng katta xavf: xabar tashqaridan keladi va ko'rsatkichlar aylana hosil qilishi mumkin. Nomni o'qiydigan sikl ko'rsatkichga ko'r-ko'rona ergashsa, cheksiz aylanadi: ishonchli kod ko'rsatkich faqat oldingi offsetga ko'rsatishini talab qiladi (RFC siqishni "oldingi nom" uchun belgilaydi).

## Misol: haqiqiy dig so'rovi va javobi

Tashqi Internet'ga chiqmaymiz: `dig` so'rovini 64-darsdagi lokal Python serveriga (o'quv uchun yozilgan, `127.64.0.3`, `example.com` zonasi) yubordim va loopback'da ushladim:

```bash
tcpdump -i lo -nn -p -w l065a.pcap 'udp port 53 and host 127.64.0.3' &
dig +norec @127.64.0.3 www.example.com AAAA
dig +norec @127.64.0.3 example.com NS
tcpdump -r l065a.pcap -nn -XX
```

Server javoblarida siqishni o'zim qo'shdim (nomlar oldingi nomga ko'rsatkich bilan yoziladi), RFC 1035 qabul qiluvchi ko'rsatkichlarni tushunishi shartligini aytadi (4.1.4). `dig` so'rovi esa haqiqiy: uni `dig` o'zi shakllantirgan.

### So'rov: 56 bayt

```text
15:57:27.620262 IP 127.0.0.1.45230 > 127.64.0.3.53: 52157 [1au] AAAA? www.example.com. (56)
	0x0000:  0000 0000 0000 0000 0000 0000 0800 4500  ..............E.
	0x0010:  0054 b703 0000 4011 c551 7f00 0001 7f40  .T....@..Q.....@
	0x0020:  0003 b0ae 0035 0040 fe95 cbbd 0020 0001  .....5.@........
	0x0030:  0000 0000 0001 0377 7777 0765 7861 6d70  .......www.examp
	0x0040:  6c65 0363 6f6d 0000 1c00 0100 0029 04d0  le.com.......)..
	0x0050:  0000 0000 000c 000a 0008 af0e 12fa a8eb  ................
	0x0060:  b9d2                                     ..
```

`tcpdump -XX` Ethernet kadrining hammasini ko'rsatadi: 14 bayt Ethernet, 20 bayt IPv4, 8 bayt UDP, jami 42 bayt, keyin DNS xabari boshlanadi (`cbbd` - ID). Kod shu hex'ni to'g'ridan-to'g'ri `net.hex` ga beradi va 42 baytni tashlab xabarni o'qiydi:

```net run
// tcpdump -XX: dig +norec @127.64.0.3 www.example.com AAAA so'rovining to'liq kadri (Ethernet 14 + IPv4 20 + UDP 8 = 42 bayt header)
const frame = net.hex(`
  0x0000:  0000 0000 0000 0000 0000 0000 0800 4500  ..............E.
  0x0010:  0054 b703 0000 4011 c551 7f00 0001 7f40  .T....@..Q.....@
  0x0020:  0003 b0ae 0035 0040 fe95 cbbd 0020 0001  .....5.@........
  0x0030:  0000 0000 0001 0377 7777 0765 7861 6d70  .......www.examp
  0x0040:  6c65 0363 6f6d 0000 1c00 0100 0029 04d0  le.com.......)..
  0x0050:  0000 0000 000c 000a 0008 af0e 12fa a8eb  ................
  0x0060:  b9d2                                     ..
`);
const msg = frame.subarray(42);
const r = new net.Reader(msg);
const id = r.u16(), flags = r.u16();
const [qd, an, ns, ar] = [r.u16(), r.u16(), r.u16(), r.u16()];
console.log(`header 12 bayt: id=0x${id.toString(16)} flags=0x${flags.toString(16).padStart(4, "0")} qd=${qd} an=${an} ns=${ns} ar=${ar}`);
console.log(`flags: qr=${flags >> 15} opcode=${(flags >> 11) & 15} aa=${(flags >> 10) & 1} tc=${(flags >> 9) & 1} rd=${(flags >> 8) & 1} ra=${(flags >> 7) & 1} ad=${(flags >> 5) & 1} rcode=${flags & 15}`);

const labels: string[] = [];
for (let len = r.u8(); len !== 0; len = r.u8()) labels.push(r.ascii(len));
console.log(`question: ${labels.join(".")}. type=${r.u16()} class=${r.u16()}  (offset ${r.offset} da tugadi)`);

console.log(`additional: name=${r.u8()} type=${r.u16()} udp=${r.u16()} ttl=0x${r.u32().toString(16).padStart(8, "0")} rdlen=${r.u16()}`);
console.log(`OPT rdata: option code=${r.u16()} len=${r.u16()} cookie=${net.toHex(r.rest(), "")}`);
console.log("kutubxona bilan:", JSON.stringify(net.dns.decode(msg).questions));
```

```text
header 12 bayt: id=0xcbbd flags=0x0020 qd=1 an=0 ns=0 ar=1
flags: qr=0 opcode=0 aa=0 tc=0 rd=0 ra=0 ad=1 rcode=0
question: www.example.com. type=28 class=1  (offset 33 da tugadi)
additional: name=0 type=41 udp=1232 ttl=0x00000000 rdlen=12
OPT rdata: option code=10 len=8 cookie=af0e12faa8ebb9d2
kutubxona bilan: [{"name":"www.example.com.","type":"AAAA","class":1}]
```

Header: `qd=1`, qolgan sanagichlar 0 va `ar=1` (OPT). Bayroqlar so'zi `0x0020`: `rd=0` (`+norec` rekursiyani o'chirdi), `ad=1` (yuqorida aytilgan `dig` odati). Question 21 bayt: nom 17 (`3www7example3com0`) + tur 28 (AAAA) + class 1. Offset 33 da question tugaydi va additional'da OPT boshlanadi: nom bitta `00` bayt, tur 41, class o'rnida `udp=1232` (qabul qila oladigan UDP o'lcham), TTL nol (versiya 0, `DO` yo'q), RDATA 12 bayt: bitta variant, kod 10 (COOKIE, `dig` standart bo'yicha yuboradi, RFC 7873) va 8 baytli klient qiymati. Hammasi 12 + 21 + 11 + 12 = 56 bayt, `tcpdump` ko'rsatgan `(56)` ga teng.

### Javob: name compression ish joyida

NS so'roviga javob 108 bayt. Mana tcpdump chiqishi:

```text
15:57:27.643195 IP 127.64.0.3.53 > 127.0.0.1.53182: 20768*- 2/0/3 NS ns1.example.com., NS ns2.example.com. (108)
	0x0000:  0000 0000 0000 0000 0000 0000 0800 4500  ..............E.
	0x0010:  0088 c6a2 4000 4011 757e 7f40 0003 7f00  ....@.@.u~.@....
	0x0020:  0001 0035 cfbe 0074 fec9 5120 8400 0001  ...5...t..Q.....
	0x0030:  0002 0000 0003 0765 7861 6d70 6c65 0363  .......example.c
	0x0040:  6f6d 0000 0200 01c0 0c00 0200 0100 000e  om..............
	0x0050:  1000 0603 6e73 31c0 0cc0 0c00 0200 0100  ....ns1.........
	0x0060:  000e 1000 0603 6e73 32c0 0cc0 2900 0100  ......ns2....)..
	0x0070:  0100 000e 1000 047f 4000 03c0 3b00 0100  ........@...;...
	0x0080:  0100 000e 1000 047f 4000 0400 0029 04d0  ........@....)..
	0x0090:  0000 0000 0000                           ......
```

`2/0/3` - 2 answer, 0 authority, 3 additional (ikkita glue A va OPT). Kod xabarni baytma-bayt yuradi va har nomning qanday yozilganini jadvalga chiqaradi: oddiy label'lar uzunlik bilan, ko'rsatkichlar `->offset` ko'rinishida.

```net run
// dig +norec @127.64.0.3 example.com NS javobi (tcpdump -XX), 42 baytli kadr/IP/UDP header olib tashlanadi
const frame = net.hex(`
  0x0000:  0000 0000 0000 0000 0000 0000 0800 4500  ..............E.
  0x0010:  0088 c6a2 4000 4011 757e 7f40 0003 7f00  ....@.@.u~.@....
  0x0020:  0001 0035 cfbe 0074 fec9 5120 8400 0001  ...5...t..Q.....
  0x0030:  0002 0000 0003 0765 7861 6d70 6c65 0363  .......example.c
  0x0040:  6f6d 0000 0200 01c0 0c00 0200 0100 000e  ..............
  0x0050:  1000 0603 6e73 31c0 0cc0 0c00 0200 0100  ....ns1.........
  0x0060:  000e 1000 0603 6e73 32c0 0cc0 2900 0100  ......ns2....)..
  0x0070:  0100 000e 1000 047f 4000 03c0 3b00 0100  ........@...;...
  0x0080:  0100 000e 1000 047f 4000 0400 0029 04d0  ........@....)..
  0x0090:  0000 0000 0000                           ......
`);
const msg = frame.subarray(42);
console.log("DNS xabari:", msg.length, "bayt");

// Nomni baytma-bayt yuramiz: label'lar va siqish ko'rsatkichlarini ko'rsatamiz.
function walk(off: number): { text: string; next: number } {
  const parts: string[] = [];
  for (;;) {
    const b = msg[off];
    if (b === 0) return { text: parts.join(" ") + " [0]", next: off + 1 };
    if ((b & 0xc0) === 0xc0) return { text: parts.join(" ") + ` ->${((b & 0x3f) << 8) | msg[off + 1]}`, next: off + 2 };
    parts.push(`${b}"${net.ascii(msg.subarray(off + 1, off + 1 + b))}"`);
    off += 1 + b;
  }
}
const rows: { offset: number; qism: string; nom_baytlari: string; bayt: number }[] = [];
const r = new net.Reader(msg);
r.skip(4);
const [qd, an, ns, ar] = [r.u16(), r.u16(), r.u16(), r.u16()];
let off = 12;
const sections: [string, number][] = [["question", qd], ["answer", an], ["authority", ns], ["additional", ar]];
for (const [qism, count] of sections) {
  for (let i = 0; i < count; i++) {
    const w = walk(off);
    rows.push({ offset: off, qism, nom_baytlari: w.text, bayt: w.next - off });
    off = w.next;
    if (qism === "question") { off += 4; continue; }
    const type = (msg[off] << 8) | msg[off + 1];
    const rdlen = (msg[off + 8] << 8) | msg[off + 9];
    if (type === 2) { // NS: RDATA ichida ham nom bor
      const w2 = walk(off + 10);
      rows.push({ offset: off + 10, qism: qism + " NS rdata", nom_baytlari: w2.text, bayt: rdlen });
    }
    off += 10 + rdlen; // type, class, ttl, rdlength + rdata
  }
}
net.table(rows);
```

```text
DNS xabari: 108 bayt
 offset | qism            | nom_baytlari          | bayt
--------+-----------------+-----------------------+------
 12     | question        | 7"example" 3"com" [0] | 13
 29     | answer          |  ->12                 | 2
 41     | answer NS rdata | 3"ns1" ->12           | 6
 47     | answer          |  ->12                 | 2
 59     | answer NS rdata | 3"ns2" ->12           | 6
 65     | additional      |  ->41                 | 2
 81     | additional      |  ->59                 | 2
 97     | additional      |  [0]                  | 1
```

Jadvalda siqishning to'liq manzarasi. Offset 12 da `example.com` bir marta to'liq yozilgan (13 bayt). Har ikkala answer RR egasi (29 va 47) va har ikkala NS RDATA ichidagi `example.com` qismi (`3"ns1" ->12`) shu joyga ko'rsatadi. Eng qiziq qatorlar additional'da: glue A yozuvlarining nomi `->41` va `->59`: ular `ns1.example.com` nomini boshqa RR'ning **RDATA ichidagi** nomga ko'rsatib yozgan, offset 41 da `3"ns1" ->12` turibdi. Ko'rsatkich zanjir bo'lishi mumkin: 41 dagi nom o'zi ham ko'rsatkich bilan tugaydi. Oxirgi qator offset 97: OPT egasi nomi root, bitta nol bayt, siqilmaydi.

RDLENGTH ni ham ko'ring: NS yozuvlarida u `0006` edi: `03 6e 73 31` (4 bayt) va `c0 0c` (2 bayt). Ochilgan nom `ns1.example.com.` 17 bayt bo'lardi, lekin RDLENGTH siqilgan baytlarni sanaydi. Siqishsiz har `example.com` 13 bayt yoki `ns1.example.com` 17 bayt bo'lib yozilardi; ko'rsatkich esa har safar 2 bayt.

### TC bayrog'i: 512 bayt chegarasi

Laboratoriya serverida `big.example.com` uchun 7 ta 100 baytlik qatordan iborat TXT yozuvi bor. EDNS'siz so'rasak:

```bash
dig +norec +noedns +ignore +noall +comments +question @127.64.0.3 big.example.com TXT
```

```text
;; Got answer:
;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 13325
;; flags: qr aa tc; QUERY: 1, ANSWER: 0, AUTHORITY: 0, ADDITIONAL: 0

;; QUESTION SECTION:
;big.example.com.		IN	TXT
```

`tc` yoqilgan, answer bo'sh, xabar atigi 33 bayt (header + question). Bu laboratoriya serverining tanlovi: javob 512 baytga sig'maydi, server yozuvlarni tashlab TC qo'yadi (haqiqiy server qisman javob ham berishi mumkin). `+ignore` `dig` ning TCP'ga o'tishini o'chiradi; bu lab server TCP'ni umuman tinglamaydi. Xuddi shu so'rovni `dig` ning standart EDNS (1232 bayt) bilan yuborsak, javob 763 bayt, `tc` yo'q va hamma yozuv UDP'da keladi.

### Mashq: siqilgan nomni o'qiydigan parser

`readName(msg, offset)` ni yozing: yuqoridagi javobdan istalgan offsetdagi nomni to'g'ri o'qisin, ko'rsatkichlarga ergashsin, zanjirlarni (label + ko'rsatkich, ko'rsatkich ko'rsatkichga) tushunsin va buzuq xabarda xato bersin. `next` qiymati muhim: keyingi RR boshlanadigan joyni parser shundan topadi.

```net run
// dig +norec @127.64.0.3 example.com NS javobining DNS qismi (header'dan boshlab)
const response = net.hex(`
  cf be 84 00 00 01 00 02 00 00 00 03 07 65 78 61 6d
  70 6c 65 03 63 6f 6d 00 00 02 00 01 c0 0c 00 02
  00 01 00 00 0e 10 00 06 03 6e 73 31 c0 0c c0 0c
  00 02 00 01 00 00 0e 10 00 06 03 6e 73 32 c0 0c
  c0 29 00 01 00 01 00 00 0e 10 00 04 7f 40 00 03
  c0 3b 00 01 00 01 00 00 0e 10 00 04 7f 40 00 04
  00 00 29 04 d0 00 00 00 00 00 00
`);

function readName(msg: Uint8Array, offset: number): { name: string; next: number } {
  // TODO: label'larni o'qing; 11xxxxxx bayt uchrasa ko'rsatkichga ergashing;
  // next - nom shu joyda tugagan offset (ko'rsatkich bo'lsa, ko'rsatkichdan keyingi).
  const labels: string[] = [];
  let pos = offset;
  while (msg[pos] !== 0 && (msg[pos] & 0xc0) === 0) {
    labels.push(net.ascii(msg.subarray(pos + 1, pos + 1 + msg[pos])));
    pos += 1 + msg[pos];
  }
  return { name: labels.join(".") + ".", next: pos + 1 };
}

console.log(readName(response, 12)); // question nomi
console.log(readName(response, 41)); // 1-NS yozuvining RDATA'si
```

```net test
const same = (msg: Uint8Array, off: number) => {
  const mine = readName(msg, off), ref = net.dns.readName(msg, off);
  return mine.name === ref.name && mine.next === ref.next;
};
const throws = (f: () => unknown) => { try { f(); return false; } catch { return true; } };
const enc = net.dns.encodeName("mail.example.org.");
// 0: to'liq nom, keyin "www" + ko'rsatkich->0 (6 bayt), keyin ko'rsatkich->"www" (zanjir)
const chain = net.concat(enc, Uint8Array.of(3, 0x77, 0x77, 0x77, 0xc0, 0x00), Uint8Array.of(0xc0, enc.length));
check("question nomi: example.com. va next=25", () => readName(response, 12).name === "example.com." && readName(response, 12).next === 25);
check("faqat ko'rsatkichdan iborat nom (offset 29)", () => same(response, 29) && readName(response, 29).next === 31);
check("label + ko'rsatkich: ns1.example.com. (offset 41)", () => readName(response, 41).name === "ns1.example.com." && readName(response, 41).next === 47);
check("ko'rsatkich boshqa RR'ning RDATA'siga ko'rsatadi (offset 65)", () => readName(response, 65).name === "ns1.example.com." && same(response, 65));
check("ko'rsatkich zanjiri: ko'rsatkich label+ko'rsatkichga", () => readName(chain, enc.length + 6).name === "www.mail.example.org." && readName(chain, enc.length + 6).next === enc.length + 8);
check("root nomi bitta nol bayt", () => readName(Uint8Array.of(0), 0).name === "." && readName(Uint8Array.of(0), 0).next === 1);
check("o'ziga ko'rsatuvchi ko'rsatkich Error beradi", () => throws(() => readName(Uint8Array.of(0, 0, 0xc0, 0x02), 2)));
check("oldinga ko'rsatuvchi ko'rsatkich Error beradi", () => throws(() => readName(Uint8Array.of(0xc0, 0x04, 0, 0, 1, 0x61, 0), 0)));
```

Starter label'larni o'qiydi, lekin ko'rsatkichni tushunmaydi: shuning uchun ko'rsatkichli nomlar va `next` testlardan o'tmaydi. Birinchi navbatda `next` ni ikki holat uchun alohida o'ylab ko'ring (nol bayt bilan tugagan nom va ko'rsatkich bilan tugagan nom), keyin aylanish va chegaralardan himoyani qo'shing.

## Qachon qo'llamaslik kerak

- **Parser'ni o'zingiz yozish.** Ishlab chiqarish kodida DNS'ni `dns` moduli yoki tekshirilgan kutubxona bilan ishlating (Node.js'da `dns.resolve*` va `dns.lookup`, 71-darsda batafsil). Xabarni qo'lda parse qilish monitoring, proksi, test vositalari va xavfsizlik tadqiqotlari uchun; chunki parser tashqaridan kelgan baytlarni ishlaydi va siqish ko'rsatkichlari klassik zaiflik manbai.
- **"Javob har doim UDP'ga sig'adi".** Katta TXT, ko'p NS/A yozuvlar va DNSSEC imzolari 512 baytdan, ba'zan 1232 baytdan ham oshadi. Firewall yoki cloud security group'da faqat udp/53 ochib, tcp/53 ni yopish `TC` javobidan keyin timeout beradi. Ikkala protokolni oching.
- **EDNS o'lchamini baland qo'yish.** Katta qabul o'lchami katta javobni fragmentatsiyaga uchratadi; ba'zi yo'llarda fragmentlar tushib qoladi va javob jim yo'qoladi (14 va 20-darslar). Shu sababli `dig` 1232 ni standart qilgan (yuqorida ko'rdik) va TC/TCP'ga tayanadi.
- **Siqishni "xotira tejash" deb o'ylash.** Siqish xabar hajmini kamaytiradi, ammo parser murakkabligini oshiradi. Yangi yozuv turlarida RDATA nomlari siqilmaydi: shuning uchun parser noma'lum turni o'tkazib yubora oladi.
- **ID va 12 baytli header'ni "himoya" deb olish.** ID 16 bit: u faqat so'rov va javobni bog'laydi, kriptografik himoya emas (72-darsda batafsil).

## Production'da

- **Xabarni ko'rish.** `tcpdump -i any -nn -XX 'udp port 53 or tcp port 53'` bilan xabarlarni hex'da oling, hex'ni shu darsdagidek `net.hex` ga qo'ying. Tezkor ko'rinish: `tcpdump -nn 'port 53'` har qatorda ID, bayroqlar (`+` RD, `*` AA, `-` RA o'rnatilmagan, `|` TC), sanagichlar `2/0/3` va xabar uzunligini beradi.
- **TC kuzatuvi.** `tcpdump -nn 'udp port 53 and udp[10] & 2 != 0'` (header'dagi bayroq baytining TC biti, UDP header 8 bayt + ID 2 bayt = offset 10, TC bayroqning 1 << 1 biti) qisqartirilgan javoblarni ushlaydi; ular ko'p bo'lsa TCP'ga o'tish yuklamasi oshadi. TCP'ga o'tish ishlashini `dig +tcp @server nom TXT` bilan tekshiring.
- **Javob o'lchami.** `dig` oxiridagi `MSG SIZE rcvd` va `;; flags:` qatoriga qarang. Javob 1232 baytga yaqinlashsa, yozuvlarni qisqartirishni (TXT'ni bo'lish, keraksiz NS/A'ni olib tashlash) o'ylang.
- **EDNS ishlayaptimi.** `dig +edns=0 +bufsize=4096 nom` va `dig +noedns nom` javoblarini solishtiring: birinchisi ishlab, ikkinchisi yo'q bo'lsa, yo'lda EDNS yoki katta UDP paketlar to'sib qo'yilgan.
- **Xavfsizlik.** O'z parser'ingizda: har o'qishdan oldin chegarani tekshiring, ko'rsatkichlarni faqat orqaga ruxsat bering, nom uzunligini 255 bilan va bo'lim sanagichlarini haqiqiy xabar uzunligi bilan cheklang.

## Xulosa

- DNS xabari: 12 baytli header (ID, bayroqlar, to'rt sanagich) va to'rt bo'lim: question, answer, authority, additional. RR maydonlari: NAME, TYPE, CLASS, TTL, RDLENGTH, RDATA.
- Nom label'lar ketma-ketligi (uzunlik + baytlar, nol bilan tugaydi); label 63, nom 255 baytgacha.
- Name compression: `11` bilan boshlanuvchi 14 bitli offset oldingi nomga ko'rsatadi, RDATA ichiga ham; RDLENGTH siqilgan baytlarni sanaydi; parser aylanishdan himoyalanishi shart.
- UDP xabari EDNS'siz 512 baytgacha; sig'masa `TC` qo'yiladi va klient TCP'da (2 baytli uzunlik bilan) qayta so'raydi, shuning uchun tcp/53 ochiq bo'lishi kerak.
- EDNS(0) OPT yozuvi additional bo'limiga qo'shiladi: CLASS maydonida UDP o'lchami, TTL'da versiya va `DO`, RDATA'da variantlar (masalan COOKIE).
- Real xabarni `tcpdump -XX` bilan oling va baytma-bayt o'qing: `dig` chiqishi bu baytlarning matnga aylantirilgan ko'rinishi.
