---
n: 71
slug: unsafe
title: "unsafe: Pointer qoidalari, narx va xavf"
summary: "unsafe.String/Slice bilan nusxasiz konvertatsiya qancha tejaydi va qaysi shart buzilsa map kaliti sinadi, unsafe.Pointer va uintptr qoidalari, Sizeof/Alignof/Offsetof bilan struct joylashuvi va unsafe'ni qachon ishlatmaslik kerak."
duration: 35
sources:
  - id: pkg-unsafe
    note: "Pointer'ning olti ruxsat etilgan naqshi, uintptr bitta ifodada qaytarilishi shart, String/StringData/Slice/SliceData, Add, Sizeof/Alignof/Offsetof tavsiflari"
  - id: 100go
    note: "Ro'yxatdagi xatolar kontekstida: optimallashtirishdan oldin o'lchash; unsafe haqida alohida bob sifatida emas"
quiz:
  - q: "`key := unsafe.String(&buf[0], len(buf))` bilan olingan satr map kaliti sifatida saqlandi, keyin `buf` keyingi qator bilan qayta yozildi. Nima bo'ladi?"
    options:
      - "Hech narsa bo'lmaydi: Go satrlari o'zgarmas, shuning uchun map kalitni o'zi nusxalaydi"
      - "Kalit buferning o'ziga ishora qiladi: bufer o'zgarsa, kalit o'zgarib, qidiruv buziladi"
      - "Compiler xato beradi, chunki `unsafe.String` natijasini map kaliti qilib bo'lmaydi"
      - "Runtime bufer qayta yozilgan zahoti buni aniqlab, `concurrent map writes` bilan to'xtaydi"
    answer: 1
    explain: "unsafe.String nusxa olmaydi: satr buferning baytlariga ishora qiladi. Hujjat baytlar satr yashar ekan o'zgartirilmasligi shartini qo'yadi. Shu shart buzilgach map ichki tuzilmasi (hash va kalit mos kelmay qoladi) noto'g'ri ishlaydi. Panic yoki kompilyatsiya xatosi kafolatlanmagan."
  - q: "Shu mashinada 66 baytli `[]byte` ni `string(b)` bilan o'girish median 44.4 ns va 1 alloc, `unsafe.String` bilan 1.6 ns va 0 alloc berdi. To'g'ri xulosa qaysi?"
    options:
      - "`unsafe` har qanday dasturni taxminan 27 baravar tezlashtiradi, uni hamma joyda ishlating"
      - "Alloc yo'qolishi ns/op ga ta'sir qilmaydi, farq faqat benchmark shovqinidan kelib chiqqan"
      - "Raqamlar o'lchov xatosi, chunki `unsafe.String` ham aslida baytlarni nusxalashi shart"
      - "Shu amal arzonlashdi, foyda issiq yo'lda va bufer o'zgarmasagina bor"
    answer: 3
    explain: "Mikrobenchmark faqat shu amalni o'lchaydi. Butun dastur vaqtiga ta'siri profil bilan aniqlanadi (64-dars). Qoidani buzish xavfi esa tezlikdan oldin turadi."
  - q: "`u := uintptr(unsafe.Pointer(p))` yozilib, keyingi satrda `q := (*int32)(unsafe.Pointer(u + 16))` bajarildi. Nega bu unsafe hujjatidagi qoidaga zid?"
    options:
      - "`uintptr` GC uchun ko'rsatkich emas: konversiya va arifmetika bitta ifodada bo'lishi kerak"
      - "`uintptr` 32 bitli tur, shuning uchun 64 bitli manzil unga sig'maydi va yuqori qismi kesiladi"
      - "`unsafe.Pointer` ni `uintptr` ga o'tkazishning o'zi taqiqlangan, hatto chop etish uchun ham"
      - "Aslida qoida buzilmaydi: GC `u` ni ham ko'rsatkich deb biladi, `go vet` shunchaki uslubni aytadi"
    answer: 0
    explain: "Hujjat uintptr'ni 'butun son, ko'rsatkich emas' deb ta'riflaydi: obyekt ko'chsa yoki GC uni yig'sa, o'zgaruvchidagi son eskirgan manzil bo'lib qoladi. Pointer'ni uintptr'ga o'tkazish o'zi taqiqlanmagan (masalan, manzilni chop etish uchun)."
  - q: "`struct{ Active bool; Fuel int64; Moving bool }` uchun `unsafe.Sizeof` shu mashinada (linux/amd64) 24 chiqdi. `Fuel`, `Active`, `Moving` tartibida yozilsa nima bo'ladi va nega?"
    options:
      - "24 ligicha qoladi: Go o'lchamni maydonlar tartibiga bog'liq bo'lmagan holda hisoblaydi"
      - "10 bo'ladi: `Active` va `Moving` yonma-yon kelgach, padding umuman kerak bo'lmaydi"
      - "16 bo'ladi: ikki bool yonma-yon turadi va padding faqat struct'ning oxirida qoladi"
      - "32 bo'ladi: `Fuel` birinchi kelsa, compiler har bir maydonni 8 baytga kengaytiradi"
    answer: 2
    explain: "Hujjat Sizeof struct uchun padding'ni ham o'z ichiga olishini aytadi. Birinchi tartibda bool'dan keyin 7 bayt padding int64 uchun va oxirida yana 7 bayt. Ikkinchisida faqat oxirida 6 bayt. Shu mashinada o'lchandi: 24 va 16."
  - q: "`b := unsafe.Slice(unsafe.StringData(s), len(s))` dan olingan `b` ga `b[0] = 'X'` yozilsa nima kutiladi?"
    options:
      - "Yozishdan oldin runtime baytlarning yangi nusxasini yaratadi va `s` o'zgarmay qoladi"
      - "Bu taqiqlangan: xatti-harakat noaniq, panic yoki xotira buzilishi mumkin"
      - "Yozuv doim muvaffaqiyatli bo'ladi va `s` ham o'zgaradi, bu hujjatlangan normal holat"
      - "Compile-time xato bo'ladi, chunki `unsafe.StringData` baytlari faqat o'qish turida"
    answer: 1
    explain: "unsafe.StringData hujjati qaytarilgan baytlarni o'zgartirmaslikni talab qiladi, chunki satrlar o'zgarmas. Literal satrlar ko'pincha faqat o'qish uchun xotirada turadi va yozish jarayonni qulatishi mumkin."
  - q: "Quyidagilardan qaysi biri `unsafe`ni ishlatishga eng yaxshi asos?"
    options:
      - "Jamoa a'zosi shu konvertatsiyani `unsafe` bilan yozish odatda ancha tez bo'lishini aytdi"
      - "Kod qisqaradi va ortiqcha nusxalash qatorlari yo'qolib, o'qilishi ancha yengillashadi"
      - "Ishonchli maqola aynan shunday usul boshqa loyihada 30% tezlashish berganini yozgan"
      - "Profil issiq joyni ko'rsatdi, xavfsiz variant yetmadi, invariant hujjatlanib testlandi"
    answer: 3
    explain: "unsafe kompilyator kafolatlarini o'chiradi. Uning qiymati faqat o'lchangan va cheklangan joyda to'laydi. Qolgan sabablar mas'uliyatni oshiradi, foydani isbotlamaydi."
task:
  title: "Qayta ishlatiladigan bufer va xavfsiz kalit"
  prompt: |
    `countDevices` har qatorni bitta qayta ishlatiladigan `buf` ga oladi va `unsafe.String` bilan olingan satrni map kaliti qiladi. Bufer keyingi qatorda qayta yoziladi, shuning uchun kalitlar buzuladi (starter `3 3 0 0` chiqaradi: uzunlik 3, lekin `dev-00418` va `dev-00419` topilmaydi).

    `unsafe` ni olib tashlang va funksiyani to'g'rilang: har qator uchun avval `idx[string(buf)]` bilan qidiring (kompilyator bunday qidiruvda satr nusxasini yaratmaydi), yangi qurilma uchungina `string(buf)` nusxasini saqlang. Natijada `counts` to'g'ri bo'lsin va ajratmalar soni qatorlar soniga emas, noyob qurilmalar soniga bog'liq bo'lsin. `main` ga 1000 qatorli ikkinchi chaqiruv qo'shilgan bo'lishi mumkin; unda `AllocsPerRun` 5 qatorli holatdagidan oshmasligi kerak.
  lang: go
  starter: |
    package main

    import (
        "fmt"
        "testing"
        "unsafe"
    )

    // countDevices har qatorni bitta qayta ishlatiladigan buferga oladi
    // va qurilma nomi bo'yicha sanaydi.
    // Muammo: kalit buferning o'ziga ishora qiladi (nusxa yo'q), bufer esa
    // keyingi qatorda qayta yoziladi, shuning uchun map buziladi.
    func countDevices(lines []string) map[string]int {
        counts := make(map[string]int)
        buf := make([]byte, 0, 32)
        for _, line := range lines {
            buf = append(buf[:0], line...)
            key := unsafe.String(&buf[0], len(buf))
            counts[key]++
        }
        return counts
    }

    func main() {
        lines := []string{"dev-00417", "dev-00418", "dev-00417", "dev-00419", "dev-00417"}
        counts := countDevices(lines)
        fmt.Println(len(counts), counts["dev-00417"], counts["dev-00418"], counts["dev-00419"])
        fmt.Println(testingAllocs(lines))
    }

    func testingAllocs(lines []string) float64 {
        return testing.AllocsPerRun(100, func() { countDevices(lines) })
    }
  solution: |
    package main

    import (
        "fmt"
        "testing"
    )

    // countDevices har qatorni bitta qayta ishlatiladigan buferga oladi
    // va qurilma nomi bo'yicha sanaydi. Kalit satri faqat yangi qurilma
    // uchun nusxalanadi; mavjud kalitni qidirish nusxa talab qilmaydi.
    func countDevices(lines []string) map[string]int {
        idx := make(map[string]*int)
        buf := make([]byte, 0, 32)
        for _, line := range lines {
            buf = append(buf[:0], line...)
            if p, ok := idx[string(buf)]; ok {
                *p++
                continue
            }
            key := string(buf)
            n := 1
            idx[key] = &n
        }
        counts := make(map[string]int, len(idx))
        for k, p := range idx {
            counts[k] = *p
        }
        return counts
    }

    func main() {
        lines := []string{"dev-00417", "dev-00418", "dev-00417", "dev-00419", "dev-00417"}
        counts := countDevices(lines)
        fmt.Println(len(counts), counts["dev-00417"], counts["dev-00418"], counts["dev-00419"])
        fmt.Println(testingAllocs(lines))
        many := make([]string, 0, 1000)
        for i := 0; i < 1000; i++ {
            many = append(many, lines[i%len(lines)])
        }
        fmt.Println(testingAllocs(many))
    }

    func testingAllocs(lines []string) float64 {
        return testing.AllocsPerRun(100, func() { countDevices(lines) })
    }
  solutionNotes: |
    - `unsafe.String` nusxa olmaydi; satr bufer baytlariga ishora qiladi. Bufer qayta yozilgach map kaliti ham o'zgaradi va map ichki invarianti (hash va kalit mosligi) buziladi. Starter chiqishi `3 3 0 0` shuni ko'rsatadi, ammo bu xatti-harakat kafolatlanmagan.
    - `idx[string(buf)]` shaklidagi qidiruvni Go compiler nusxasiz bajaradi, shuning uchun mavjud qurilma uchun alloc yo'q. Yangi qurilma uchun `key := string(buf)` haqiqiy nusxa va map kaliti sifatida xavfsiz.
    - Sanagich `*int` sifatida saqlanadi, shunda `*p++` kalitni qayta yaratmaydi (shu mashinada `m[string(buf)]++` har chaqiruvda 1 alloc qildi, `_ = m[string(buf)]` esa 0).
    - Shu mashinada (Go 1.24.7) tekshirildi: yechim `3 3 1 1` chiqardi, `AllocsPerRun` 5 qatorda ham, 1000 qatorda ham 8 bo'ldi, ya'ni ajratmalar qatorlar soniga bog'liq emas.
  checklist:
    - "`unsafe` import qilinmagan"
    - "Natija `3 3 1 1` (len, dev-00417, dev-00418, dev-00419)"
    - "Mavjud qurilma uchun `string(buf)` faqat map qidiruvida ishlatilgan"
    - "1000 qatorli holatda AllocsPerRun 5 qatorli holatdan oshmaydi"
    - "`go vet` ogohlantirishsiz o'tadi"
---

## Muammo

`unsafe` paketi Go'da tip tizimi va xotira xavfsizligi kafolatlarini chetlab o'tadigan yagona rasmiy eshik. U optimallashtirish uchun jozibali ko'rinadi, lekin yomon ishlatilganda eng og'ir xatolarni beradi: tasodifiy xotira buzilishi, GC bilan bog'liq crash yoki jimgina noto'g'ri natija. Bunday xatolar testda ko'rinmasligi, faqat yuk ostida yoki boshqa Go versiyasida chiqishi mumkin.

Telemetriya servisida uchrashadigan tipik holat: tarmoqdan o'qilgan `[]byte` ni har safar `string(b)` qilib map kaliti yoki log maydoni sifatida ishlatamiz. Har konvertatsiya nusxa va alloc demak (67-darsda ko'rdik). Bir nuqta uchun bu arzon, lekin sekundiga yuz minglab xabar kelsa, profilda aynan shu chiqib qolishi mumkin. `unsafe.String` bilan nusxasiz o'girish mumkin, ammo bufer qayta ishlatilsa, satr "o'zgaruvchan satr"ga aylanadi va map kalitlari buziladi.

Ikkinchi holat: struct'dagi maydonlar xotirada qanday joylashganini bilish yoki maydonga ofset bo'yicha murojaat qilish kerak (binary format, shared memory). Bu yerda `unsafe.Pointer` va `uintptr` arifmetikasi kerak bo'ladi va unda eng nozik qoidalar yashiringan: `uintptr` ni o'zgaruvchiga saqlab qo'ysangiz, kod "ishlaydi", lekin GC obyektni ko'chirsa yoki yig'sa, eskirgan manzilga yozasiz.

Bu darsda `unsafe` ning narxi va xavfi o'lchangan raqamlar, real chiqish va hujjatdagi qoidalar bilan beriladi. C bilan integratsiya (cgo) keyingi darsda (72-dars).

## Asosiy g'oya

`unsafe` "tezlik tugmasi" emas, u shartnoma o'zgartiruvchi vosita. Odatiy Go kodida kompilyator va runtime sizga kafolat beradi: satr o'zgarmas, slice chegarasi tekshiriladi, GC ko'rsatkichlarni biladi. `unsafe` bu kafolatlarning bir qismini sizga topshiradi: siz qoidani bilasiz va o'zingiz saqlaysiz.

Shuning uchun uch qoida:

1. Avval xavfsiz variantni yozing va o'lchang (63-dars). Faqat profil (64-65 darslar) issiq joyni ko'rsatsa, `unsafe` ni ko'rib chiqing.
2. Xavfli kodni kichik funksiyaga o'rang, invariantni izohda yozing ("b bu satr yashar ekan o'zgartirilmaydi") va test bilan qoplang.
3. Hujjatdagi ruxsat etilgan naqshlardan tashqariga chiqmang. Hujjat aytadi: bu naqshlardan tashqaridagi kod bugun yoki kelajakda yaroqsiz bo'lishi mumkin.

`unsafe` paketi ikki guruh vositani beradi:

- tekshiriladigan, kichik funksiyalar: `String`, `StringData`, `Slice`, `SliceData` (Go 1.17 va 1.20 da qo'shilgan), `Add` (Go 1.17), `Sizeof`, `Alignof`, `Offsetof`;
- `unsafe.Pointer`: har qanday tipdagi ko'rsatkichdan va unga aylantirish, hamda `uintptr` bilan o'zaro aylantirish.

`String` va `Slice` pointer arifmetikasidan ko'ra xavfsizroq: ular uzunlikni tekshiradi (manfiy uzunlik yoki `nil` bilan nolga teng bo'lmagan uzunlikda runtime panic) va yozilishi oson. Lekin asosiy shartni olib tashlamaydi: hujjat satr uchun uzatilgan baytlar satr mavjud bo'lgan davrda o'zgartirilmasligi kerak deydi, `StringData` qaytargan baytlar esa umuman o'zgartirilmasligi kerak.

## Chuqurroq: unsafe.String, Pointer qoidalari va struct joylashuvi

### Nusxasiz konvertatsiya nimani tejaydi

`string(b)` yangi xotira ajratadi va baytlarni nusxalaydi. `unsafe.String(&b[0], len(b))` esa faqat satr sarlavhasini (ko'rsatkich va uzunlik) yaratadi; bu ikki so'z, alloc yo'q. Teskari tomon: `unsafe.Slice(unsafe.StringData(s), len(s))` satrdan slice beradi, lekin unga yozish mumkin emas, chunki satr xotirasi o'zgarmas deb qabul qilingan (literal satrlar ko'pincha faqat o'qish uchun sahifada turadi).

Bu o'zgarmaslik sharti amalda eng ko'p buziladigan joy. `bufio.Scanner.Bytes()` va `net.Conn.Read` buferi kabi qayta ishlatiladigan baytlarni satrga nusxasiz o'girsangiz, satr keyingi o'qishdan keyin boshqa narsani ko'rsatadi. Pastdagi misolda bu real chiqish bilan ko'rinadi.

### Map va qayta ishlatiladigan bufer

Map kalitlari "o'zgarmas" deb faraz qilinadi: map hash'ni kalit asosida hisoblab, yozuvni shu hash bo'yicha joylaydi (Go 1.24 da Swiss map). Kalit baytlari keyin o'zgarsa, yangi qidiruv hash'i boshqa joyga ketadi va kalit "yo'qoladi". Standart kutubxona esa bir maxsus holatni bilib, nusxasiz bajaradi: `m[string(b)]` shaklidagi qidiruvda kompilyator vaqtinchalik satr yaratmaydi. Shu mashinada `_ = m[string(buf)]` 0 alloc berdi, `m[string(buf)]++` esa 1 alloc. Demak, ko'p holatda `unsafe` ham kerak emas: qidiruvni nusxasiz qiling, yozishda esa haqiqiy nusxa oling. Topshiriq shu naqshga qurilgan.

### unsafe.Pointer: olti naqsh va uintptr tuzog'i

`unsafe.Pointer` bilan to'rt maxsus amal bor: istalgan tipdagi ko'rsatkichdan `Pointer` ga, `Pointer` dan istalgan ko'rsatkichga, `uintptr` dan `Pointer` ga va `Pointer` dan `uintptr` ga. Hujjat bu amallarni "tip tizimini yengib, ixtiyoriy xotirani o'qish va yozish" deb ta'riflaydi va faqat olti naqshni ruxsat etilgan deb sanaydi. Amalda ko'p uchraydiganlari:

- **`*T1` dan `*T2` ga** (1-naqsh): T2 T1 dan katta bo'lmasa va xotira joylashuvi mos bo'lsa, ma'lumotni boshqa tip sifatida o'qish. Hujjat misoli `math.Float64bits` realizatsiyasi: `*(*uint64)(unsafe.Pointer(&f))`.
- **Pointer'dan `uintptr` ga, orqaga qaytmasdan** (2-naqsh): manzilni chop etish yoki log qilish uchun. Bu qiymatni keyin `Pointer` ga qaytarish umuman yaroqsiz.
- **Arifmetika bilan `uintptr` va orqaga** (3-naqsh): ikkala aylantirish **bitta ifodada** bo'lishi shart, orada faqat arifmetika. Natija asl ajratilgan obyekt ichida qolishi kerak. C'dan farqli o'laroq, obyektning oxiridan bir qadam keyingi manzilga o'tish ham yaroqsiz.
- **Syscall argumenti** (4-naqsh): `syscall.Syscall(..., uintptr(unsafe.Pointer(p)), ...)`: aylantirish chaqiruv ifodasining o'zida bo'lishi shart, shunda kompilyator obyektni chaqiruv tugaguncha ushlab turadi.
- **`reflect.Value.Pointer` / `UnsafeAddr` va `reflect.SliceHeader` / `StringHeader.Data`** (5 va 6-naqsh): natijani darhol, o'sha ifodada `Pointer` ga aylantirish; sarlavha struct'larini o'zlari e'lon qilib to'ldirish yaroqsiz (Go 1.20 dan bu tiplar eskirgan deb belgilangan, o'rniga `unsafe.String` va `unsafe.Slice`).

Eng ko'p uchraydigan xato: `u := uintptr(unsafe.Pointer(p))` deb o'zgaruvchiga saqlash va keyin `unsafe.Pointer(u + off)` qilish. Hujjat bu holatni aynan shunday yaroqsiz deb ko'rsatadi: `uintptr` butun son, uning ichida ko'rsatkich semantikasi yo'q; obyekt ko'chsa yoki GC uni yig'sa, son yangilanmaydi. `go vet` bunday kodni tutadi (shu mashinada, Go 1.24.7: `possible misuse of unsafe.Pointer`), lekin hujjat ogohlantiradi: vet jim bo'lsa ham kod to'g'riligi kafolatlanmaydi.

Go 1.17 dan `unsafe.Add(ptr, n)` bor: u `Pointer(uintptr(ptr) + uintptr(n))` ni bitta chaqiruvda bajaradi, ya'ni 3-naqshni xato qilish qiyinroq shaklda beradi. Qoidalar o'zgarmaydi: natija asl obyekt ichida qolishi kerak.

### Sizeof, Alignof, Offsetof: struct padding

Bu uch funksiya konstanta qaytaradi (o'zgaruvchan o'lchamli tip bo'lmasa) va xavfsiz: ular xotirani o'qimaydi. `Sizeof` slice yoki interface uchun faqat sarlavha o'lchamini beradi, ko'rsatilgan ma'lumotni emas; struct uchun padding'ni ham hisoblaydi. Maydon tartibi o'lchamga ta'sir qiladi, chunki har maydon o'z tekislash (alignment) chegarasida turishi kerak. Telemetriya uchun nuqtalar millionlab saqlansa, struct tartibi xotirani sezilarli o'zgartiradi. Pastdagi misolda bir xil uch maydon 24 va 16 bayt beradi.

## Misol: nusxasiz konvertatsiya, qoida buzilishi va struct joylashuvi

Birinchi dastur nusxasiz satr buferga bog'langanini va map kaliti buzilishini ko'rsatadi (Go 1.24.7):

```go run
package main

import (
	"fmt"
	"unsafe"
)

func bytesToStringSafe(b []byte) string { return string(b) }

func bytesToStringZero(b []byte) string {
	if len(b) == 0 {
		return ""
	}
	return unsafe.String(&b[0], len(b))
}

func main() {
	buf := []byte("abc")
	s := bytesToStringZero(buf)
	buf[0] = 'X'
	fmt.Println("nusxasiz string, buf o'zgargach:", s)
	buf2 := []byte("abc")
	s2 := bytesToStringSafe(buf2)
	buf2[0] = 'X'
	fmt.Println("nusxali string, buf o'zgargach:", s2)

	line := []byte("dev-00417")
	m := map[string]int{}
	key := bytesToStringZero(line)
	m[key]++
	copy(line, "dev-99999") // bufer qayta ishlatildi
	fmt.Printf("kalit: %q, qidiruv dev-00417: %d\n", key, m["dev-00417"])
}
```

```text
nusxasiz string, buf o'zgargach: Xbc
nusxali string, buf o'zgargach: abc
kalit: "dev-99999", qidiruv dev-00417: 0
```

`s` bufer bilan birga o'zgardi: satr o'zgarmas degan Go kafolati shu yerda sizning zimmangizda. Oxirgi qatorda `m["dev-00417"]` 0 qaytardi: kalit "dev-99999" ga aylandi, lekin map uni eski joyda ushlab turibdi. Bu kod qoidani ataylab buzadi; productionda bunday xato jimgina noto'g'ri natija bo'lardi.

Ikkinchi dastur struct joylashuvini va ruxsat etilgan naqshlarni ko'rsatadi:

```go run
package main

import (
	"fmt"
	"unsafe"
)

type Loose struct {
	Active bool
	Fuel   int64
	Moving bool
}

type Tight struct {
	Fuel   int64
	Active bool
	Moving bool
}

type Point struct {
	Lat, Lon float64
	Speed    int32
}

func main() {
	var l Loose
	var t Tight
	fmt.Println("Loose:", unsafe.Sizeof(l), unsafe.Alignof(l),
		unsafe.Offsetof(l.Active), unsafe.Offsetof(l.Fuel), unsafe.Offsetof(l.Moving))
	fmt.Println("Tight:", unsafe.Sizeof(t), unsafe.Alignof(t),
		unsafe.Offsetof(t.Fuel), unsafe.Offsetof(t.Active), unsafe.Offsetof(t.Moving))
	fmt.Println("Point:", unsafe.Sizeof(Point{}))

	// 3-naqsh: Pointer -> uintptr -> Pointer bitta ifodada.
	p := Point{Lat: 41.31, Lon: 69.24, Speed: 60}
	speed := (*int32)(unsafe.Pointer(uintptr(unsafe.Pointer(&p)) + unsafe.Offsetof(p.Speed)))
	// unsafe.Add shu ishni o'qilishi osonroq qiladi.
	lon := (*float64)(unsafe.Add(unsafe.Pointer(&p), unsafe.Offsetof(p.Lon)))
	fmt.Println("speed:", *speed, "lon:", *lon)

	xs := [4]int32{10, 20, 30, 40}
	third := *(*int32)(unsafe.Add(unsafe.Pointer(&xs[0]), 2*unsafe.Sizeof(xs[0])))
	fmt.Println("xs[2]:", third)

	// 1-naqsh: *T1 dan *T2 ga (math.Float64bits shaklida).
	f := 1.5
	fmt.Printf("%#x\n", *(*uint64)(unsafe.Pointer(&f)))
}
```

```text
Loose: 24 8 0 8 16
Tight: 16 8 0 8 9
Point: 24
speed: 60 lon: 69.24
xs[2]: 30
0x3ff8000000000000
```

`Loose` da `Fuel` 8 ofsetga tushadi (oldida 7 bayt padding), `Moving` 16 da, oxirida yana 7 bayt padding: jami 24. `Tight` da ikki `bool` yonma-yon, oxirida 6 bayt padding: 16. Natijalar shu mashinaga (linux/amd64, Go 1.24.7) tegishli; 32 bitli arxitekturada tekislash boshqacha bo'lishi mumkin. Maydon ofsetini bu yerda `Offsetof` beradi, qo'lda `8` yozib qo'ymaymiz.

### O'lchov

Quyidagi raqamlar mening o'lchovim: Go 1.24.7, `GOARCH=amd64`, Intel Xeon 2.10 GHz, 2 yadro, virtual mashina (shovqinli). `benchstat` yo'q, shuning uchun har benchmark `-count=8` bilan yurgizildi va median keltirildi. Benchmark'lar `b.Loop` bilan; kirish: 66 baytli `[]byte`.

| Benchmark | Median ns/op | B/op | allocs/op |
|---|---|---|---|
| `string(b)` (nusxa) | 44.4 | 80 | 1 |
| `unsafe.String` (nusxasiz) | 1.61 | 0 | 0 |

Nusxasiz variant nusxa va allocni olib tashladi (80 baytli blok, chunki 66 bayt o'lcham sinfiga yaxlitlanadi). Nusxali variantning ns/op sochilishi katta edi (38 dan 121 ns gacha, GC ta'siri), nusxasizniki esa tor (1.49 dan 1.84 gacha). Bu mikrobenchmark: butun servisga ta'sirini faqat profil ko'rsatadi.

## Qachon qo'llamaslik kerak

`unsafe` ni "chiroyli" yoki "tezroq bo'lishi kerak" degan sabab bilan ishlatmang. Alloc bitta qo'ng'iroqda 40 ns bo'lsa, u sekundiga milliondan kam chaqiriladigan joyda ahamiyatsiz. Avval nusxani kamaytiring: `strings.Builder`, oldindan ajratish, `m[string(b)]` qidiruv naqshi (67-dars). `unsafe` oxirgi chora.

`unsafe.Pointer` bilan `uintptr` arifmetikasi ancha xavfli: GC pointer'ni `uintptr` ga o'tganda ko'rmaydi. Imkon bo'lsa `unsafe.String`, `unsafe.Slice`, `unsafe.Add` kabi tekshiriladigan shakllarni ishlating; `pkg.go.dev/unsafe` hujjatidagi ruxsat etilgan naqshlardan tashqariga chiqmang. `go vet` ni CI'da yoqing, lekin uning sukutiga ishonmang.

Qayta ishlatiladigan buferdan olingan nusxasiz satrni qaytarmang, kanalga yubormang, map'da saqlamang, goroutine'ga bermang. Natija bufer yashagan doiradan chiqib ketsa, nusxa oling.

Maydon ofsetini qo'lda hisoblab, `unsafe` bilan o'qimang: struct tartibi yoki arxitektura o'zgarsa, kod jimgina buziladi. Ofset kerak bo'lsa `Offsetof` ishlating. Binary protokol uchun `encoding/binary` yetarli, va u xavfsiz.

`unsafe` dan foydalanadigan kutubxona Go versiyasi o'zgarganda sinishi mumkin: hujjat "bugun yoki kelajakda yaroqsiz bo'lishi mumkin" deb ogohlantiradi. Ichki runtime tuzilmalariga (masalan, map yoki interface ichki tuzilishiga) tayanmang: ular hujjatlashtirilmagan va versiyalar orasida o'zgaradi.

## Stack'da: Node.js/TypeScript bilan solishtirish

Node.js'da `Buffer.toString()` har doim nusxa oladi; V8 satrlari o'zgarmas va JavaScript'da o'zgarmaslikni buzish usuli yo'q. Shuning uchun "nusxasiz konvertatsiya" tushunchasi frontend/Node dasturchisiga begona: u yerda xotira xavfsizligini runtime kafolatlaydi. Go'da bu kafolat standart, lekin `unsafe` import qilinishi bilan o'chadi. Kod ko'rib chiqishda (code review) `unsafe` ni qizil bayroq sifatida qabul qiling va unga profil hamda o'lchov ilova qilishni talab qiling.

TypeScript'da `Buffer` va `TypedArray` ustida `DataView` bilan ofset bo'yicha o'qish xavfsiz: chegaradan chiqsangiz `RangeError` olasiz. Go'da shunga o'xshash ish (`unsafe.Add` bilan ofset) chegarani tekshirmaydi: noto'g'ri ofset jimgina boshqa xotirani o'qiydi. Binary formatlar uchun `encoding/binary` yoki `binary.BigEndian.Uint32(b[4:])` kabi tekshiriladigan yo'lni tanlang.

## Xulosa

- `unsafe.String` va `unsafe.Slice` nusxa va allocni olib tashlaydi (shu mashinada 44.4 ns va 1 alloc o'rniga 1.61 ns va 0 alloc), lekin satr yashar ekan baytlar o'zgartirilmasligi sharti sizning zimmangizda.
- Qayta ishlatiladigan bufer va nusxasiz satr map kalitini buzadi (real chiqish: `m["dev-00417"]` 0). Qidiruvda `m[string(b)]` nusxasiz, yozishda esa haqiqiy nusxa oling.
- `uintptr` butun son, ko'rsatkich emas: Pointer'dan `uintptr` ga va orqaga arifmetika bilan o'tish bitta ifodada bo'lishi shart; o'zgaruvchiga saqlash yaroqsiz, `go vet` buni tutadi.
- `Sizeof`, `Alignof`, `Offsetof` struct padding'ni ko'rsatadi: bir xil uch maydon tartibga qarab 24 yoki 16 bayt (linux/amd64).
- `unsafe` faqat profil ko'rsatgan va xavfsiz variant yetmagan joyda, kichik doirada, hujjatlangan invariant va test bilan ishlatiladi.
