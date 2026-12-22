---
n: 20
slug: udp-skan
title: "UDP skan: nima uchun sekin va noaniq"
summary: "UDP'da handshake yo'q, shuning uchun ochiq port ko'pincha jim turadi va sukut filtrdan ajralmaydi (`open|filtered`). Yopiq port ICMP port unreachable qaytaradi, lekin host bu xabarlarni cheklaydi va skan soatlab cho'ziladi. Laboratoriyada javob turlari, ICMP tezlik chegarasining ta'siri, skan vaqtini hisoblash va firewall izi ko'riladi."
duration: 50
sources:
  - id: nmap-techniques
    note: "UDP scan: javoblardan holat tayinlash, protokolga xos payload, ICMP rate limiting va 65536 port vaqti"
  - id: rfc-768
    note: "UDP header va yetkazib berish kafolati yo'qligi"
  - id: rfc-792
    note: "Destination Unreachable, code 3 (port unreachable)"
  - id: rfc-1812
    note: "4.3.2.8 (ICMP xato xabarlari tezligini cheklash) va code 13"
quiz:
  - q: "UDP probe'ga javob kelmadi va qayta yuborilgandan keyin ham sukut. Holat qanday?"
    options:
      - "`closed`, chunki qayta yuborilgan probe'ga ham javob yo'q"
      - "`open|filtered`: xizmat jim qolgan yoki filtr to'sgan"
      - "`open`, chunki ICMP rad javobi kelmagani portni tasdiqlaydi"
      - "`unfiltered`, chunki probe hech qanday filtrga duch kelmagan"
    answer: 1
    explain: "UDP'da tasdiq yo'q. Ochiq port noto'g'ri formatdagi datagrammaga odatda javob bermaydi, DROP qiluvchi firewall ham sukut beradi. Bu ikkisini shu natijadan ajratib bo'lmaydi."
  - q: "UDP probe'ga ICMP type 3 code 3 keldi. Bu nimani bildiradi?"
    options:
      - "Port ochiq: xizmat ICMP orqali probe'ni tasdiqlagan"
      - "Firewall paketni ma'muriy taqiq qoidasi bilan to'sgan"
      - "Port unreachable: host yetib borildi, port `closed`"
      - "Paket yo'lda TTL tugagani uchun hostga yetmagan"
    answer: 2
    explain: "Code 3 aynan port unreachable. Ma'muriy taqiq code 13, TTL tugashi esa type 11."
  - q: "Nega yopiq UDP portlar ko'p hostda skanni sekinlashtiradi?"
    options:
      - "Har bir yopiq UDP port handshake tugashini uzoq kutishga majbur qiladi"
      - "UDP paketlari TCP segmentlaridan katta bo'lib, kanalni to'ldirib qo'yadi"
      - "Skaner har bir yopiq portda xizmatga mos parol so'rovini ham yuboradi"
      - "Host ICMP xatolarini cheklaydi, tez skanda javoblar kelmay qoladi"
    answer: 3
    explain: "Nmap hujjati Linux'ning eski yadrosida bu chegara soniyasiga bitta ekanini misol qiladi va 65536 portlik skan 18 soatdan oshishini hisoblaydi. RFC 1812 ham router'larga ICMP xatolarini cheklashni tavsiya qiladi."
  - q: "Soniyasiga bitta ICMP chegarasi bo'lgan hostda 1800 ta yopiq UDP port bor. Skanning quyi vaqt chegarasi qancha?"
    options:
      - "30 daqiqa atrofida"
      - "1.8 soniya"
      - "18 soat"
      - "Vaqt port soniga bog'liq emas"
    answer: 0
    explain: "Har yopiq port bitta ICMP javobi talab qiladi: 1800 javob soniyasiga bittadan 1800 soniya, ya'ni 30 daqiqa. Skaner qancha tez yuborishidan qat'i nazar."
  - q: "`dc01` da 123/udp `open|filtered`. Hisobotga nima yozasiz?"
    options:
      - "\"NTP xizmati ochiq va amplification'ga zaif\""
      - "\"123/udp holati noma'lum, egasidan so'raladi\""
      - "\"123/udp porti yopiq, qo'shimcha chora kerak emas\""
      - "Hech narsa: noaniq natija hisobotga yozilmaydi"
    answer: 1
    explain: "Noaniqlik ham natija. Uni yashirish yoki taxminni fakt qilib yozish noto'g'ri; keyingi qadam bilan birga qayd etiladi."
  - q: "Qaysi holat UDP portni `open` deb ishonchli tasdiqlaydi?"
    options:
      - "ICMP javobi kelmasligi"
      - "Skan uzoq davom etishi"
      - "Portdan UDP javob datagrammasi kelishi"
      - "Port raqami ma'lum xizmatga mos kelishi"
    answer: 2
    explain: "Faqat nishondan javob dalil. Port raqami taxmin, sukut esa noaniq. Shu sabab skanerlar 53 va 161 kabi portlarga protokolga mos so'rov yuboradi."
task:
  title: "UDP skan vaqtini rejalashtirish"
  prompt: |
    RoE oynasiga sig'ishini bilish uchun `udpSeconds(plan)` funksiyasini yozing. Model:

    - har portga bitta probe; sukut saqlagan portlarga yana bitta qayta yuborish;
    - yuborish tezligi `pps` paket/soniya;
    - yopiq portlar ICMP javobini `icmpPerSec` tezlikda beradi.

    Natija ikki chegaraning kattasi: barcha paketlarni yuborish vaqti va barcha ICMP javoblarini kutish vaqti. Starter faqat yuborish vaqtini hisoblaydi.
  lang: ts
  starter: |
    type Plan = { ports: number; closed: number; silent: number; pps: number; icmpPerSec: number };

    function udpSeconds(p: Plan): number {
      // TODO: qayta yuborishlar va ICMP chegarasi
      return p.ports / p.pps;
    }

    console.log(udpSeconds({ ports: 300, closed: 300, silent: 0, pps: 100, icmpPerSec: 1 }));
  solution: |
    type Plan = { ports: number; closed: number; silent: number; pps: number; icmpPerSec: number };

    function udpSeconds(p: Plan): number {
      const sending = (p.ports + p.silent) / p.pps;
      const waiting = p.closed / p.icmpPerSec;
      return Math.max(sending, waiting);
    }

    console.log(udpSeconds({ ports: 300, closed: 300, silent: 0, pps: 100, icmpPerSec: 1 }));
  solutionNotes: |
    - Ikki jarayon parallel ketadi, shuning uchun yig'indi emas, maksimum olinadi.
    - Yopiq port ko'p bo'lsa `pps` ni oshirish foydasiz: chegara nishon tomonida.
    - Sukutli portlar ko'p bo'lsa (filtrlangan host) aksincha yuborish va qayta urinish vaqti belgilaydi.
    - Bu o'quv modeli: real skaner timeout va moslashuvchan tezlik qo'shadi.
  checklist:
    - "yopiq portlar ICMP chegarasi bo'yicha hisoblanadi"
    - "sukutli portlar qayta yuborish bilan ikki paket"
    - "ikki chegaraning kattasi qaytadi"
---

## Muammo

Avtopark tashqi skan hisobotida UDP bo'limi bo'sh. Oradan bir oy o'tib ichki tekshiruvda `mon01` serveridagi SNMP xizmati standart `public` community nomi bilan javob berayotgani topiladi: undan tizim haqida batafsil ma'lumot o'qish mumkin. Pentester izoh beradi: "UDP juda sekin, vaqtimiz yetmadi". Boshqa bir hisobotda teskarisi: yigirmata UDP portning hammasi "ochiq" deb yozilgan, aslida ular javob bermagan, xolos.

UDP xizmatlari (DNS, SNMP, DHCP, NTP, VPN kalit almashinuvi) kam emas va ko'pincha e'tibordan chetda qoladi. Muammo shundaki, TCP'da (18-19 darslar) protokolning o'zi javob berishga majbur qiladi, UDP'da esa bunday majburiyat yo'q. Buni tushunmasdan UDP natijasini na to'g'ri o'qib, na vaqtini to'g'ri rejalashtirib bo'ladi.

## Asosiy g'oya

### UDP'da nima yo'q

RFC 768 bo'yicha UDP header'i atigi to'rt maydondan iborat: manba porti, nishon porti, uzunlik va checksum. Handshake, tasdiq va yetkazib berish kafolati yo'q (Networking kursining 37-darsi). Datagramma kelganda ilova javob qaytarishi ham, jimgina tashlashi ham mumkin. Noto'g'ri formatdagi so'rovni tashlash odatiy va to'g'ri xatti-harakat.

Skaner uchun faqat ikki aniq signal bor:

- nishondan **UDP javob** keldi: port `open`;
- **ICMP** xato xabari keldi: code 3 (port unreachable) bo'lsa `closed`, boshqa unreachable kodlari (1, 2, 9, 10, 13) bo'lsa `filtered`.

Qolgan hamma holat sukut, ya'ni `open|filtered`.

| Probe'ga javob | Holat |
|---|---|
| UDP datagrammasi | `open` |
| ICMP type 3 code 3 | `closed` |
| ICMP type 3, code 1, 2, 9, 10, 13 | `filtered` |
| javob yo'q (qayta urinishdan keyin ham) | `open\|filtered` |

E'tibor bering: TCP bilan solishtirganda ma'no teskariga o'xshaydi. TCP SYN skanda sukut filtr belgisi, ochiq port esa gapiradi. UDP'da yopiq port gapiradi (ICMP orqali), ochiq port ko'pincha jim.

### Protokolga mos so'rov

Bo'sh datagrammaga kam xizmat javob beradi. Shuning uchun skanerlar ma'lum portlarga o'sha protokolning to'g'ri so'rovini yuboradi: 53 portga DNS so'rovi, 161 ga SNMP so'rovi. Javob kelsa, port `open`, va ko'pincha xizmat turi ham aniqlanadi. Boshqa portlarga paket bo'sh ketadi. Versiya aniqlash (22-dars) `open|filtered` portlarga qo'shimcha probe yuborib, ayrimlarini `open` ga aylantiradi.

## Chuqurroq: nega sekin

Ochiq va filtrlangan portlar javob bermaydi, skaner timeout kutadi va paket yo'qolgan bo'lishi mumkinligi uchun qayta yuboradi. Yopiq port esa ICMP qaytaradi, ammo ko'p tizimlar bu xabarlarning tezligini cheklaydi. RFC 1812 router'lar Destination Unreachable kabi ICMP xato xabarlari tezligini cheklay olishi kerakligini tavsiya sifatida yozadi (bu host'lar uchun emas, router'lar uchun talab; host yadrolari ham o'z chegarasini qo'yadi).

Nmap hujjati misoli: Linux 2.4.20 yadrosi destination unreachable xabarlarini soniyasiga bittagacha cheklagan va bunday chegarada 65536 portlik UDP skan 18 soatdan oshadi. Hisob oddiy: 65535 javob soniyasiga bittadan 65535 soniya, ya'ni 18.2 soat. Boshqa yadro versiyasi va tizimlarda chegara boshqacha bo'lishi mumkin, shuning uchun aniq tezlikni taxmin qilmang, kichik ro'yxatda o'lchang.

Chegaradan oshib yuborilsa, ICMP javoblari kelmay qoladi va yopiq portlar `open|filtered` bo'lib ko'rinadi. Ya'ni shoshilish natijani sekinlatmaydi, buzadi.

Amaliy strategiya:

1. Avval eng ko'p uchraydigan 20-100 UDP port, butun diapazon emas.
2. Mijozdan xizmatlar ro'yxati va firewall qoidalarini so'rash: ruxsatli ishda bu eng tez manba.
3. Bir nechta hostni parallel skanerlash: chegara har host uchun alohida.
4. Ichki konfiguratsiya auditi: serverda `ss -lun` UDP'da nima tinglayotganini bir zumda va aniq ko'rsatadi (egasi ruxsati bilan).

```bash
# server egasi yoki audit akkaunti: UDP'da tinglayotgan jarayonlar
ss -lunp
```

### UDP xizmatlari bo'yicha nimaga qaraladi

Ochiq UDP port topilgach, savol "bu yerda nima va u kimga ochiq bo'lishi kerak" bo'ladi.

| Port | Xizmat | Tekshiriladigan savol |
|---|---|---|
| 53 | DNS | rekursiya tashqaridan ochiqmi, zonani ko'chirish cheklanganmi (10-dars) |
| 123 | NTP | kimlarga javob beradi, boshqaruv so'rovlari yopiqmi |
| 161 | SNMP | qaysi versiya, standart community nomi qoldirilganmi |
| 500 | IKE (VPN) | faqat kerakli tarmoqqa ochiqmi, eski sozlama bormi |

Bu savollarning ko'pi skan bilan emas, konfiguratsiyani ko'rish bilan javob topadi. Skan "xizmat shu manbadan yetib boriladi" degan dalilni beradi, sozlama esa nega shunday ekanini tushuntiradi.

### Noaniqlikni kamaytirish

`open|filtered` natijani toraytirishning ruxsatli usullari bor. Birinchisi: xuddi shu hostda ma'lum yopiq port ICMP qaytaradimi, deb qarash. Qaytarsa, host ICMP yuboryapti va sukut saqlagan port ro'yxati qisqa bo'lsa, ularda xizmat bo'lishi ehtimoli yuqoriroq. Hech bir port ICMP qaytarmasa, filtr hamma narsani tashlayotgan bo'lishi mumkin va sukutdan hech qanday xulosa chiqmaydi. Ikkinchisi: protokolga mos probe. Uchinchisi: mijozdan firewall qoidasini so'rash. To'rtinchisi: server tomonida paket ushlash (Networking kursining 6-darsi): probe yetib kelgani va ilova nima qilgani bevosita ko'rinadi. Oxirgi usul eng aniq, lekin mijoz jamoasi bilan birga ishlashni talab qiladi.

## Misol: javoblar, vaqt va iz

> **Ta'lim maqsadida.** UDP port skani faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda uni faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Uch xil javobni yonma-yon ko'ramiz: ofisdan monitoring serveri, internetdan VPN shlyuzi.

```pt run
const lab = pt.lab();
const corp = lab.net.from("corp");
const probes: [string, any, number][] = [
  ["corp", corp, 161], ["corp", corp, 53], ["internet", lab.net, 500], ["internet", lab.net, 123],
];
for (const [from, view, port] of probes) {
  const host = from === "corp" ? "mon01" : "vpn.avtopark.test";
  const r = view.probe(host, port, { type: "udp" });
  console.log(`${from.padEnd(8)} ${host.split(".")[0]}:${port}`.padEnd(20), r.state.padEnd(13), r.reason);
}
```

```text
corp     mon01:161   open          udp-response
corp     mon01:53    closed        port-unreach
internet vpn:500     open|filtered javob yo'q (xizmat bu probe'ga javob bermaydi)
internet vpn:123     open|filtered javob yo'q (firewall DROP)
```

`mon01` da SNMP javob berdi: `open`. 53 portda ICMP keldi: `closed`. VPN'dagi 500 portda haqiqatan xizmat bor (IKE kalit almashinuvi), lekin u bu probe'ga javob bermaydi; 123 port esa perimetrda tashlanadi. Ikkala natija ham `open|filtered`, garchi ortidagi haqiqat butunlay boshqa. Model `reason` matnida farqni aytadi, chunki u dunyoni biladi; real skaner faqat sukutni ko'radi.

`mon01` dagi ochiq SNMP keyingi tekshiruvni talab qiladi: community nomi va versiyasi (25-dars).

### ICMP chegarasi vaqtni qanday belgilaydi

Bir xil 300 portni TCP va UDP bilan skanerlaymiz.

```pt run
for (const type of ["syn", "udp"] as const) {
  const lab = pt.lab();
  const res = lab.net.from("corp").scan("app01", { type, ports: "1-300" });
  console.log(type.padEnd(4), `${res.packets} paket, ${res.duration}`, JSON.stringify(res.hosts[0].counts));
  for (const n of res.notes) console.log("  !", n);
  const alerts = lab.net.noise().alerts.map((a: any) => a.rule);
  console.log("  alert:", alerts.join(", "), "| firewall conn:", lab.eng.events({ kind: "conn" }).length);
}
```

```text
syn  304 paket, 3.04 s {"closed":296,"open":1,"filtered":3}
  alert: port-scan, port-scan-slow | firewall conn: 100
udp  300 paket, 5 daq 0 s {"closed":300}
  ! UDP: nishon ICMP 'port unreachable' javoblarini cheklaydi (~1/s), skan shu tezlikka bog'lanib qoldi
  alert: port-scan, port-scan-slow | firewall conn: 100
```

Paket soni deyarli bir xil, vaqt esa yuz baravarga yaqin farq qiladi: UDP'da har yopiq port ICMP javobi uchun navbat kutadi (modelda soniyasiga bitta). 65535 portga shu nisbatni qo'llasangiz, bitta host bir sutkaning katta qismini oladi. IDS UDP skanni ham port soni bo'yicha ko'rdi, sekinligi uni yashirmadi. Modelda firewall logiga host boshiga cheklangan sondagi probe alohida yoziladi, qolgani xulosaga kiradi, shuning uchun `conn` soni 300 dan kichik.

### Mashq: skan vaqtini rejalashtirish

RoE oynasiga sig'mas skanni boshlash mijoz bilan ortiqcha muammo. Vaqtni oldindan hisoblang. Starter faqat paket yuborish vaqtini oladi va ICMP chegarasini unutadi.

```pt run
type Plan = { ports: number; closed: number; silent: number; pps: number; icmpPerSec: number };

function udpSeconds(p: Plan): number {
  // TODO: qayta yuborishlar va ICMP chegarasi
  return p.ports / p.pps;
}

console.log(udpSeconds({ ports: 300, closed: 300, silent: 0, pps: 100, icmpPerSec: 1 }));
```

```pt test
const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;
check("laboratoriya bilan mos", () => near(udpSeconds({ ports: 300, closed: 300, silent: 0, pps: 100, icmpPerSec: 1 }), pt.lab().net.from("corp").scan("app01", { type: "udp", ports: "1-300" }).seconds));
check("sukutli host: qayta yuborish hisoblanadi", () => near(udpSeconds({ ports: 100, closed: 0, silent: 100, pps: 10, icmpPerSec: 1 }), 20));
check("aralash holatda katta chegara", () => near(udpSeconds({ ports: 1000, closed: 50, silent: 950, pps: 10, icmpPerSec: 1 }), 195));
check("65535 yopiq port 18 soatdan oshadi", () => udpSeconds({ ports: 65535, closed: 65535, silent: 0, pps: 1000, icmpPerSec: 1 }) > 18 * 3600);
```

### Rejaga misol

Avtopark ichki testi uchun UDP rejasi shunday yozilishi mumkin: birinchi kuni serverlar segmentida 53, 67, 123, 161, 500 kabi boshqaruv va infratuzilma portlari; natijadagi `open` portlar konfiguratsiya tekshiruviga o'tadi; `open|filtered` lar mijozning firewall qoidalari bilan solishtiriladi; qolgan diapazon faqat alohida sabab bo'lsa va oyna yetsa tekshiriladi. Hisobotda "UDP: 5 port, 4 host; qolgan portlar tekshirilmagan" degan jumla turadi. Bunday ochiq cheklov keyingi baholashga ish qoldiradi va mijozda noto'g'ri ishonch tug'dirmaydi.

## Qachon qo'llamaslik kerak

**Butun UDP diapazonini o'ylamasdan skanerlamang.** Oyna tugaydi, natija yarim qoladi. Tor, asoslangan ro'yxat va uni hisobotda ochiq yozish yaxshiroq.

**`open|filtered` ni "ochiq" deb ham, "yopiq" deb ham yozmang.** Birinchisi false positive va ortiqcha ish, ikkinchisi yashirin xizmatni qoldirish.

**Protokolga xos so'rovlar zararsiz deb o'ylamang.** Ular ilovaga haqiqiy so'rov: SNMP'ga community nomi bilan murojaat autentifikatsiya urinishi hisoblanadi. Login va community sinovlari RoE'da alohida kelishiladi.

**UDP probe'ni uchinchi tomon manziliga yubormang.** UDP'da manba manzilini soxtalashtirish oson bo'lgani uchun ayrim UDP xizmatlari kuchaytirish (amplification) hujumlarida ishlatiladi (Networking kursining 72-darsi). Bu kurs bunday sinovlarni o'rgatmaydi; ochiq amplifikator topilsa, konfiguratsiya topilmasi sifatida yoziladi.

## Himoyachi nuqtai nazaridan

UDP skan belgisi: bitta manbadan ko'p UDP portga datagramma va nishondan chiqayotgan ko'p ICMP port unreachable. Ikkinchi belgi alohida foydali, chunki uni nishon tomonidagi oqim loglarida ham ko'rish mumkin.

Mustahkamlash:

- UDP xizmatlarini inventarlash va keraksizlarini o'chirish (`ss -lunp` natijasi bilan kutilgan ro'yxatni solishtirish);
- boshqaruv protokollarini (SNMP) faqat boshqaruv segmentidan ochish, standart community nomlarini almashtirish va imkon bo'lsa SNMPv3 ga o'tish;
- perimetrda default-deny: e'lon qilinmagan UDP port tashqaridan javob bermasin;
- ICMP xatolarini butunlay o'chirish o'rniga cheklash: to'liq bloklash diagnostika va Path MTU Discovery'ni buzishi mumkin.

Hisobotga UDP bo'limida qaysi portlar tekshirilgani, qaysilari tekshirilmagani va `open|filtered` natijalar uchun tavsiya etilgan aniqlashtirish usuli yoziladi.

**Aniqlash qoidasini sozlash.** Normal tarmoqda DNS resolver yoki monitoring serveri ham ko'p UDP so'rov yuboradi. Shuning uchun qoida paket soniga emas, turli nishon portlari soniga va rad javoblari ulushiga qaraydi. Ma'lum monitoring manbalari (laboratoriyadagi `mon01` kabi) ro'yxatga olinadi, lekin butunlay istisno qilinmaydi: u server buzilsa, aynan shu manbadan kelgan g'ayrioddiy so'rovlar muhim signal bo'ladi. Qoidani ishga tushirgach, uni ruxsatli skan bilan sinab, alert chiqqanini va navbatchi uni ko'rganini tekshiring.

## Xulosa

- UDP'da handshake yo'q: ochiq port jim bo'lishi mumkin, shuning uchun sukut `open|filtered`.
- `open` faqat UDP javob bilan, `closed` ICMP code 3 bilan isbotlanadi.
- ICMP tezlik chegarasi skan vaqtini belgilaydi; shoshilish natijani buzadi.
- Tor port ro'yxati, mijoz ma'lumoti va konfiguratsiya auditi ko'r skandan samaraliroq.
- UDP skan ham aniqlanadi: ko'p port va ko'p ICMP xatosi.
