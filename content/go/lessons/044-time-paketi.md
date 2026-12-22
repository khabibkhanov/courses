---
n: 44
slug: time-paketi
title: "time paketi: Timer, Ticker, monotonic soat va time.After tuzoqlari"
summary: "Wall va monotonic soat (Sub, Since, Round(0), == tuzog'i), Timer va Ticker semantikasi, Go 1.23 dagi buferlanmagan timer kanallari va GC o'zgarishi (go.mod va asynctimerchan), time.After va AfterFunc, context bilan farqi, Duration overflow, vaqt zonalari va soatni inyeksiya qilib testlash."
duration: 45
sources:
  - id: pkg-time
    note: "Package time: Monotonic Clocks bo'limi, Time tipi (== va Equal), NewTimer/Timer.Stop/Timer.Reset, NewTicker/Ticker.Stop, After, Tick, AfterFunc, Duration, Time.Sub, Duration.Abs/Round, AddDate, LoadLocation"
  - id: go123
    note: "Timer changes bo'limi: GC uchun yaroqli timer va ticker, buferlanmagan timer kanali, len/cap 0, go.mod go 1.23.0 sharti va asynctimerchan=1"
  - id: 100go
    note: "Testing bandlari (100go.co ro'yxati bo'yicha boshqa darslarda tekshirilgan): #86 testda sleep, #87 vaqt API"
quiz:
  - q: "Servis `start := time.Now()` oladi, so'ng NTP wall clock'ni 2 soniya orqaga suradi, 100 ms'lik ish tugagach `time.Since(start)` chaqiriladi. Natija qanday?"
    options:
      - "Manfiy qiymat: wall clock 100 ms ichida orqaga surilgan"
      - "Taxminan 2 soniya: siljish o'lchovga qo'shilib ketadi"
      - "Taxminan 100 ms: Since monotonic o'qishga tayanadi"
      - "Panic: Since manfiy vaqt farqini hisoblay olmay to'xtaydi"
    answer: 2
    explain: "Paket hujjati: Now qaytargan Time monotonic o'qishni saqlaydi, Since/Sub/Before kabi o'lchash amallari uni ishlatadi, shuning uchun wall clock o'zgarsa ham natija taxminan 100 ms. Wall o'qish faqat vaqt aytish uchun."
  - q: "`t := time.Now(); u := t.Round(0)`. `t == u` va `t.Equal(u)` nima qaytaradi?"
    options:
      - "`==` true, `Equal` true: bir lahza"
      - "`==` false, `Equal` esa true"
      - "`==` true, `Equal` false: `Equal` qat'iy"
      - "`==` false, `Equal` false: `u` boshqa"
    answer: 1
    explain: "Round(0) monotonic o'qishni olib tashlaydi. `==` Location va monotonic o'qishni ham solishtiradi, shuning uchun false. Equal faqat lahzani solishtiradi (u monotonic o'qish bo'lmasa wall o'qishga o'tadi). Darsdagi misolda aynan shu chiqdi."
  - q: "`go 1.24` yozilgan modulda `t := time.NewTimer(10ms)`, timer tugaguncha kutildi, kanaldan hech kim o'qimadi. `t.Stop()` nima qaytaradi va undan keyin `<-t.C`?"
    options:
      - "`true`; keyingi `<-t.C` bloklanadi"
      - "`false`; `<-t.C` eski qiymatni beradi"
      - "`false`; `<-t.C` yopiq kanaldan o'qiydi"
      - "`true`; `<-t.C` darhol vaqt beradi"
    answer: 0
    explain: "Go 1.23 hujjati: dastur t.C dan hali o'qimagan bo'lsa, Stop true qaytarishi kafolatlangan va undan keyin t.C dan qabul bloklanadi. Eski rejimda (asynctimerchan=1) false va eskirgan qiymat chiqadi. Stop kanalni hech qachon yopmaydi."
  - q: "Kod `go 1.22` yozilgan `go.mod` bilan Go 1.24 toolchain'da quriladi. Timer kanali haqida nima to'g'ri?"
    options:
      - "Yangi semantika ishlaydi: uni go.mod emas, toolchain versiyasi belgilaydi"
      - "Build rad etiladi: go.mod'dagi versiya toolchain versiyasidan eski bo'lmaydi"
      - "Timer kanali sig'imi 2 ga chiqadi: ikki semantika orasidagi moslik rejimi"
      - "Eski semantika qoladi: yangisi `go 1.23.0` va undan yangi modulda yoqiladi"
    answer: 3
    explain: "Go 1.23 release notes: yangi timer xatti-harakatlari faqat asosiy dastur go.mod ichida go 1.23.0 yoki yangi satr bo'lgan modulda yoqiladi, eski dasturlarda eski xatti-harakat qoladi. asynctimerchan=1 yangi modulda ham eskisiga qaytaradi."
  - q: "`f := time.AfterFunc(d, work); ...; if !f.Stop() { ... }`. `Stop` `false` qaytardi. Nima aniq?"
    options:
      - "`work` hech qachon ishga tushmaydi, chunki Stop uni bekor qilib bo'lgan"
      - "`work` o'z goroutine'ida boshlangan, lekin tugagani aniq emas"
      - "`work` tugab bo'lgan, shuning uchun natijasini o'qish xavfsiz"
      - "Timer yaroqsiz holga o'tgan, `Reset` bilan ham qayta ishlamaydi"
    answer: 1
    explain: "Hujjat: AfterFunc timer'ida Stop false qaytarsa, timer ishlab bo'lgan va f o'z goroutine'ida boshlangan; Stop f tugashini kutmaydi. Tugashni bilish uchun f bilan aniq sinxronlash kerak. Qayta ishlatish mumkin: Reset ishlaydi."
  - q: "`n := 10_000_000_000` (int) o'zgaruvchi, `d := time.Duration(n) * time.Second`. `d` nima?"
    options:
      - "Taxminan 317 yilga teng Duration"
      - "Kompilyatsiya xatosi: overflow"
      - "`int64` da o'ralib ketgan manfiy qiymat"
      - "`math.MaxInt64` da to'yingan Duration"
    answer: 2
    explain: "Duration int64 nanosekund (taxminan 290 yil). Ko'paytirish oddiy int64 arifmetikasi, o'zgaruvchi bilan overflow jim sodir bo'ladi (darsda -2346317h... chiqdi). Kompilyatsiya xatosini faqat konstanta ifoda beradi. To'yinish Sub, Round, Truncate uchun, ko'paytirish uchun emas."
task:
  title: "Soatni inyeksiya qilinadigan kesh"
  prompt: |
    `Cache` yozuvlarni TTL bilan saqlaydi, lekin `time.Now()` ni to'g'ridan-to'g'ri chaqiradi, shuning uchun `main` TTL tugashini ko'rish uchun `time.Sleep` qiladi (sekin va flaky).

    Tuzating:
    - `NewCache(ttl, now)` `now func() time.Time` qabul qilsin; `Set` va `Get` faqat shu funksiyadan foydalansin.
    - `main` soxta soat bilan ishlasin: `time.Sleep` bo'lmasin, vaqt `now = now.Add(...)` bilan surilsin.
    - Muddat chegarasi: yozilgandan aynan `ttl` o'tgan lahzada yozuv eskirgan hisoblansin (19 ms: hit, 20 ms: yo'q).
    - Kutilgan chiqish: `hit: true`, `hit 19 ms dan keyin: true`, `hit 20 ms dan keyin: false`.
  lang: go
  starter: |
    package main

    import (
        "fmt"
        "time"
    )

    type entry struct {
        val     string
        expires time.Time
    }

    type Cache struct {
        ttl  time.Duration
        data map[string]entry
    }

    func NewCache(ttl time.Duration) *Cache {
        return &Cache{ttl: ttl, data: make(map[string]entry)}
    }

    func (c *Cache) Set(k, v string) {
        c.data[k] = entry{val: v, expires: time.Now().Add(c.ttl)}
    }

    func (c *Cache) Get(k string) (string, bool) {
        e, ok := c.data[k]
        if !ok || time.Now().After(e.expires) {
            return "", false
        }
        return e.val, true
    }

    func main() {
        c := NewCache(20 * time.Millisecond)
        c.Set("driver:7", "online")
        _, ok := c.Get("driver:7")
        fmt.Println("hit:", ok)

        time.Sleep(30 * time.Millisecond) // sekin va flaky
        _, ok = c.Get("driver:7")
        fmt.Println("hit 30 ms dan keyin:", ok)
    }
  solution: |
    package main

    import (
        "fmt"
        "time"
    )

    type entry struct {
        val     string
        expires time.Time
    }

    // Cache vaqtni now funksiyasi orqali oladi: testda soxta soat beriladi.
    type Cache struct {
        ttl  time.Duration
        now  func() time.Time
        data map[string]entry
    }

    func NewCache(ttl time.Duration, now func() time.Time) *Cache {
        return &Cache{ttl: ttl, now: now, data: make(map[string]entry)}
    }

    func (c *Cache) Set(k, v string) {
        c.data[k] = entry{val: v, expires: c.now().Add(c.ttl)}
    }

    func (c *Cache) Get(k string) (string, bool) {
        e, ok := c.data[k]
        // expires aynan hozirgi lahza bo'lsa ham yozuv eskirgan hisoblanadi.
        if !ok || !c.now().Before(e.expires) {
            return "", false
        }
        return e.val, true
    }

    func main() {
        now := time.Date(2025, 1, 1, 9, 0, 0, 0, time.UTC)
        c := NewCache(20*time.Millisecond, func() time.Time { return now })

        c.Set("driver:7", "online")
        _, ok := c.Get("driver:7")
        fmt.Println("hit:", ok)

        now = now.Add(19 * time.Millisecond)
        _, ok = c.Get("driver:7")
        fmt.Println("hit 19 ms dan keyin:", ok)

        now = now.Add(time.Millisecond) // aynan ttl
        _, ok = c.Get("driver:7")
        fmt.Println("hit 20 ms dan keyin:", ok)
    }
  solutionNotes: |
    - `now func() time.Time` eng yengil inyeksiya shakli: production'da `time.Now` beriladi, testda yopilgan (closure) o'zgaruvchi. Interface (`Clock`) ham ishlaydi, lekin bitta metod uchun funksiya yetarli.
    - `Get` da `!c.now().Before(e.expires)` chegarani aniq belgilaydi: aynan `expires` lahzasida yozuv eskirgan. `After` bilan yozilsa, shu lahzada hali yaroqli hisoblanardi.
    - Soxta soatdan olingan `Time` monotonic o'qishsiz (`time.Date`), shuning uchun solishtirish wall o'qish bo'yicha ketadi; production'dagi `time.Now()` esa monotonic o'qishli, ikkalasi ham `Before` bilan to'g'ri ishlaydi.
    - Bu usul timer'larni qamramaydi (`AfterFunc`, `Ticker`): ular uchun `testing/synctest` (52-dars).
  checklist:
    - "`NewCache` `now func() time.Time` qabul qiladi"
    - "Kesh ichida `time.Now()` chaqirilmaydi"
    - "`main` da `time.Sleep` yo'q"
    - "19 ms da `true`, 20 ms da `false` chiqadi"
    - "`go vet` ogohlantirishsiz o'tadi"
---

## Muammo

Telemetriya servisi har datchikdan keladigan hodisalarni kuzatadi: 30 soniya jim qolgan datchik "offline" deb belgilanadi. Kod `for { select { case ev := <-ch: ...; case <-time.After(30*time.Second): ... } }` ko'rinishida yozilgan va Go 1.22 da ishlaganda har aylanishda yangi timer yaratilib, ular 30 soniya tugamaguncha xotirada qolardi. Boshqa holat: tungi hisobot "24 soat o'tgach" deb `Add(24*time.Hour)` bilan rejalashtirilgan, DST o'tishida bir soat siljiydi. Uchinchisi: kesh TTL testi `time.Sleep(30*time.Millisecond)` ga tayanadi va CI'da vaqti-vaqti bilan yiqiladi.

Hammasi bitta paketga tegishli: `time`. Node.js'da `setTimeout`, `setInterval` va `Date.now()` bor; ularning semantikasi oddiy, chunki event loop bitta oqim. Go'da timer kanal bilan ishlaydi va goroutine'lar bilan o'zaro ta'sir qiladi, shuning uchun `Stop`, `Reset` va kanal o'qish tartibi nozik. Go 1.23 bu semantikani o'zgartirdi, shu sababli eski maqolalardagi "har doim drain qiling" qoidasi endi eskirgan.

Bu dars: wall va monotonic soat, Timer va Ticker semantikasi (Go 1.23 oldin va keyin), `time.After` tuzoqlari, `AfterFunc`, `context` bilan munosabat, `Duration` overflow, vaqt zonalari va vaqtni testlash.

## Asosiy g'oya

### Wall clock va monotonic clock

Operatsion tizim ikkita soat beradi. Wall clock (devor soati) sana va vaqtni aytadi, NTP sinxronizatsiyasi yoki qo'lda o'zgartirish natijasida orqaga yoki oldinga sakrashi mumkin. Monotonic clock hech qachon orqaga ketmaydi, lekin faqat o'tgan vaqtni o'lchash uchun yaroqli: uning qiymati joriy jarayondan tashqarida ma'noga ega emas. Paket hujjati qoidani shunday beradi: wall clock vaqtni aytish uchun, monotonic clock vaqtni o'lchash uchun.

Go API'ni ikkiga bo'lmaydi: `time.Now()` qaytargan `Time` ikkala o'qishni ham saqlaydi. Keyingi "vaqt aytish" amallari wall o'qishni, "vaqt o'lchash" amallari (solishtirish va ayirish) monotonic o'qishni ishlatadi. Shuning uchun `start := time.Now()` va `time.Since(start)` wall clock o'zgarsa ham doim musbat, taxminan to'g'ri qiymat beradi. Hujjat `time.Since(start)`, `time.Until(deadline)` va `time.Now().Before(deadline)` ni ham xuddi shunday chidamli deb ataydi.

### Timer va Ticker

`time.Timer` bir marta ishlaydi: `NewTimer(d)` yaratadi, `d` o'tgach `C` kanaliga joriy vaqtni yuboradi. `time.Ticker` davriy: `NewTicker(d)` har `d` da `C` ga yuboradi. Ticker sekin qabul qiluvchi uchun intervalni moslashtiradi yoki tick'larni tashlab yuboradi (hujjat: adjust the interval or drop ticks), ya'ni tick'lar to'planmaydi. `NewTicker` va `Ticker.Reset` nolga yoki manfiy intervalga panic qiladi, `time.Tick` esa `d <= 0` uchun `nil` qaytaradi.

Muhim tafsilot: `Ticker.Stop` kanalni yopmaydi. Hujjat sabab keltiradi: `Reset` chaqirish imkonini saqlash va kanalni o'qiyotgan boshqa goroutine "yolg'on" tick ko'rmasligi uchun. Demak `for range ticker.C` `Stop` dan keyin tugamaydi; to'xtatish uchun alohida signal (`done` kanali yoki `ctx`) kerak.

## Chuqurroq: monotonic o'qish, Timer kanallari va time.After

### Monotonic o'qish qachon yo'qoladi

Hujjatdagi qoidalar (`Monotonic Clocks` bo'limi):

- `t.Add(d)` ikkala o'qishga bir xil `d` qo'shadi, monotonic saqlanadi.
- `AddDate`, `Round`, `Truncate`, `In`, `Local`, `UTC` wall-time hisob-kitoblari bo'lgani uchun monotonic o'qishni olib tashlaydi. Kanonik usul: `t = t.Round(0)`.
- `After`, `Before`, `Equal`, `Compare` va `Sub` ikkala qiymatda ham monotonic o'qish bo'lsa faqat shuni ishlatadi; birida yo'q bo'lsa wall o'qishga o'tadi.
- `GobEncode`, `MarshalBinary`, `MarshalJSON`, `MarshalText` monotonic o'qishni yozmaydi; `Date`, `Parse`, `ParseInLocation`, `Unix` va barcha unmarshal'lar uni hosil qilmaydi, chunki o'qish faqat shu jarayon uchun ma'noli.
- Ba'zi tizimlarda kompyuter uyquga ketganda monotonic soat to'xtaydi; shunda `Sub` haqiqiy o'tgan vaqtni aks ettirmasligi mumkin va monotonic o'qishni olib tashlash kerak bo'ladi.

`==` operatori faqat lahzani emas, `Location` va monotonic o'qishni ham solishtiradi. Hujjat ko'p hollarda `Equal` ishlatishni tavsiya qiladi. Shuning uchun `Time` ni map kaliti qilish yoki `==` bilan solishtirish nozik xatolarga olib keladi: xuddi shu lahza bo'lsa-da, JSON'dan o'qilgan qiymat `Now()` natijasiga `==` emas.

### Go 1.23: timer kanallari va GC

Go 1.23 release notes ikkita katta o'zgarishni aytadi:

1. Dasturda havola qolmagan `Timer` va `Ticker` `Stop` chaqirilmagan bo'lsa ham darhol GC uchun yaroqli bo'ladi. Oldingi versiyalar to'xtatilmagan `Timer`ni ishga tushgunga qadar, `Ticker`ni esa umuman yig'masdi.
2. Timer kanali endi buferlanmagan (sig'im 0). Natija: `Reset` yoki `Stop` chaqiruvidan keyin shu chaqiruvgacha tayyorlangan eskirgan qiymat yuborilmaydi va qabul qilinmaydi. Eski versiyalarda bitta elementlik bufer `Reset` va `Stop` ni to'g'ri ishlatishni qiyinlashtirgan. Ko'rinadigan oqibat: timer kanalida `len` va `cap` endi 0 qaytaradi (1 emas). Kanal uzunligiga qarab "o'qish muvaffaqiyatli bo'ladimi" deb qaror qiladigan kod noblokirovkali qabulga (`select` bilan `default`) o'tishi kerak.

Eng muhimi: bu xatti-harakatlar faqat asosiy dastur `go.mod` ichida `go 1.23.0` yoki undan yangi satr bo'lgan modulda yoqiladi. Go 1.23 eski dasturlarni qurganda eski xatti-harakat qoladi. `GODEBUG=asynctimerchan=1` bilan yangi `go.mod` da ham eski asinxron kanallarga qaytish mumkin. Ya'ni `go 1.22` yozilgan modulni Go 1.24 toolchain bilan qursangiz ham `len(t.C)` 1 bo'lishi mumkin; versiyani `go.mod` belgilaydi, toolchain emas.

`Timer` metodlarining hujjatdagi kafolatlari (chan-based timer, Go 1.23 dan):

- `Stop`: qaytgandan keyin `t.C` dan qabul qilish bloklanadi, eskirgan qiymat kelmaydi. Agar dastur `t.C` dan hali o'qimagan bo'lsa va timer ishlayotgan hisoblansa, `Stop` `true` qaytarishi kafolatlangan. Ya'ni muddati o'tgan, lekin kanaldan o'qilmagan timer uchun ham `true`.
- `Reset`: qaytgandan keyin `t.C` dan har qanday qabul oldingi sozlamaga tegishli qiymatni olmaydi; o'qilmagan ishlayotgan timer uchun `Reset` `true` qaytaradi.
- Go 1.23 gacha `Stop` `false` qaytarsa, kanalni qo'shimcha `<-t.C` bilan "drain" qilish kerak edi. Yangi semantikada bu shart emas.

`Tick` va `After` hujjatlari ham yangilangan: "Go 1.23 dan GC havolasiz Ticker'larni yig'a oladi", "`After` yetarli bo'lsa `NewTimer` ni afzal ko'rishga sabab yo'q".

### Amalda: monotonic o'qish, Timer va Ticker

Birinchi dastur monotonic o'qish qachon bor va qachon yo'qligini ko'rsatadi (Go 1.24.7, `go vet`dan o'tgan):

```go run
package main

import (
	"encoding/json"
	"fmt"
	"strings"
	"time"
)

func main() {
	t := time.Now()
	fmt.Println("Now() monotonik o'qishga ega:", strings.Contains(t.String(), "m=+"))

	u := t.Round(0)
	fmt.Println("Round(0) dan keyin:          ", strings.Contains(u.String(), "m=+"))
	fmt.Println("t == u:", t == u, "| t.Equal(u):", t.Equal(u))

	// Add ikkala o'qishga ham qo'shadi, UTC/In/Local monotonikni olib tashlaydi.
	fmt.Println("Add saqlaydi:", strings.Contains(t.Add(time.Hour).String(), "m=+"))
	fmt.Println("UTC() olib tashlaydi:", !strings.Contains(t.UTC().String(), "m=+"))

	// Serializatsiya monotonik o'qishni tashlab ketadi.
	b, _ := json.Marshal(t)
	var back time.Time
	_ = json.Unmarshal(b, &back)
	fmt.Println("JSON dan keyin monotonik bor:", strings.Contains(back.String(), "m=+"))
	fmt.Println("back == t:", back == t, "| back.Equal(t):", back.Equal(t))

	// Location ham == ga ta'sir qiladi.
	a := time.Date(2024, 3, 10, 12, 0, 0, 0, time.UTC)
	c := a.In(time.FixedZone("UZT", 5*3600))
	fmt.Println("bir lahza, boshqa zona: ==", a == c, "Equal", a.Equal(c))
}
```

```text
Now() monotonik o'qishga ega: true
Round(0) dan keyin:           false
t == u: false | t.Equal(u): true
Add saqlaydi: true
UTC() olib tashlaydi: true
JSON dan keyin monotonik bor: false
back == t: false | back.Equal(t): true
bir lahza, boshqa zona: == false Equal true
```

`String()` monotonic o'qish bo'lsa `m=+...` qo'shimchasini chiqaradi (hujjat: debugging uchun `String` uni ko'rsatadi). Ikkinchi dasturda timer kanali: u Go 1.23 semantikasini ko'rsatadi, shuning uchun `go.mod` da `go 1.24` bor edi:

```go run
package main

import (
	"fmt"
	"time"
)

func main() {
	t := time.NewTimer(10 * time.Millisecond)
	fmt.Println("len/cap:", len(t.C), cap(t.C))

	time.Sleep(40 * time.Millisecond) // timer tugadi, lekin kanaldan hech kim o'qimadi

	fmt.Println("Stop() o'qilmagan taymerda:", t.Stop())
	select {
	case <-t.C:
		fmt.Println("eskirgan qiymat keldi")
	default:
		fmt.Println("Stop dan keyin kanal bo'sh")
	}

	// Reset: oldingi sozlamaga tegishli qiymat hech qachon kelmaydi.
	t2 := time.NewTimer(10 * time.Millisecond)
	time.Sleep(40 * time.Millisecond)
	fmt.Println("Reset natijasi:", t2.Reset(time.Hour))
	select {
	case <-t2.C:
		fmt.Println("eskirgan qiymat keldi")
	case <-time.After(50 * time.Millisecond):
		fmt.Println("Reset dan keyin eski qiymat kelmadi")
	}
}
```

```text
len/cap: 0 0
Stop() o'qilmagan taymerda: true
Stop dan keyin kanal bo'sh
Reset natijasi: true
Reset dan keyin eski qiymat kelmadi
```

Aynan shu dastur `GODEBUG=asynctimerchan=1 go run .` bilan ishga tushirilganda (eski xatti-harakat), lokal chiqish:

```text
len/cap: 0 1
Stop() o'qilmagan taymerda: false
eskirgan qiymat keldi
Reset natijasi: false
eskirgan qiymat keldi
```

Eski rejimda muddati o'tgan timer kanalida tayyor qiymat qolgan: `cap` 1, `Stop` `false`, `Reset` `false` va eskirgan qiymat `Reset` dan keyin ham keladi. Birinchi qatorda `len` 0: timer hali ishga tushmagan. Aynan shu sababli eski kod `if !t.Stop() { <-t.C }` yozardi.

Ticker va `AfterFunc`:

```go run
package main

import (
	"fmt"
	"time"
)

func main() {
	tk := time.NewTicker(10 * time.Millisecond)
	tk.Stop()
	select {
	case <-tk.C:
		fmt.Println("Stop dan keyin tick keldi")
	case <-time.After(40 * time.Millisecond):
		fmt.Println("Stop dan keyin tick yo'q; kanal yopilmagan")
	}
	tk.Reset(5 * time.Millisecond)
	<-tk.C
	fmt.Println("Reset dan keyin tick qaytdi")
	tk.Stop()

	func() {
		defer func() { fmt.Println("panic:", recover()) }()
		time.NewTicker(0)
	}()
	fmt.Println("Tick(0) nil:", time.Tick(0) == nil)

	fired := make(chan struct{})
	af := time.AfterFunc(10*time.Millisecond, func() { close(fired) })
	fmt.Println("AfterFunc C nil:", af.C == nil)
	<-fired
	fmt.Println("ishga tushgandan keyin Stop:", af.Stop())
	af2 := time.AfterFunc(time.Hour, func() {})
	fmt.Println("kutayotganda Stop:", af2.Stop(), "| qayta Stop:", af2.Stop())
}
```

```text
Stop dan keyin tick yo'q; kanal yopilmagan
Reset dan keyin tick qaytdi
panic: non-positive interval for NewTicker
Tick(0) nil: true
AfterFunc C nil: true
ishga tushgandan keyin Stop: false
kutayotganda Stop: true | qayta Stop: false
```

`Reset` to'xtatilgan ticker'ni qayta ishga tushirdi. `AfterFunc` timer'ining `C` maydoni `nil` (hujjat: "not used and will be nil").

### time.After tuzoqlari

`time.After(d)` hujjatiga ko'ra `NewTimer(d).C` bilan teng. Go 1.23 dan oldin hujjat ogohlantirgan: timer ishga tushguncha GC uni yig'maydi, shuning uchun tsiklda `time.After` ishlatilsa, har aylanishda yangi timer `d` davomida xotirada turardi. Hot path'da (soniyasiga o'n minglab hodisa) va katta `d` bilan (1 soat) bu xotira sizishiga o'xshash o'sishni berardi. Go 1.23 dan GC havolasiz, to'xtatilmagan timer'larni ham yig'adi, hujjat esa "`After` yetarli bo'lsa `NewTimer` ni afzal ko'rishga sabab yo'q" deydi.

Buni lokal o'lchadik: bir million `time.After(time.Hour)` yaratib, `runtime.GC()` dan keyin `HeapAlloc` ni tekshirish (Go 1.24.7, linux/amd64, `go 1.24` modulda):

```go
package main

import (
	"fmt"
	"runtime"
	"time"
)

func main() {
	for i := 0; i < 1_000_000; i++ {
		_ = time.After(time.Hour)
	}
	runtime.GC()
	var m runtime.MemStats
	runtime.ReadMemStats(&m)
	fmt.Println("HeapAlloc 50 MB dan kam:", m.HeapAlloc < 50<<20)
}
```

```text
HeapAlloc 50 MB dan kam: true
```

`GODEBUG=asynctimerchan=1` bilan (eski rejim) shu dastur `false` chiqardi: bir million timer GC dan keyin ham xotirada qoldi. Biz aniq megabayt sonini emas, 50 MB chegarasini tekshirdik, chunki aniq qiymat mashinaga va versiyaga bog'liq. Bu o'lchov faqat shu ikki sozlamani solishtiradi va dasturni xotira bo'yicha benchmark qilmaydi.

Ammo `time.After` baribir har chaqiruvda yangi timer yaratadi. Idle-timeout kabi tez-tez qaytariladigan holatda bitta `Timer`ni qayta ishlatish toza va arzon. Go 1.23 dan `Reset` oldin `Stop` va drain talab qilmaydi:

```go run
package main

import (
	"errors"
	"fmt"
	"time"
)

var errIdle = errors.New("hodisa kelmadi")

// watch idle muddat ichida hodisa kelmasa errIdle qaytaradi.
// Bitta Timer qayta ishlatiladi: har hodisada Reset.
func watch(events <-chan int, idle time.Duration) (int, error) {
	t := time.NewTimer(idle)
	defer t.Stop()
	n := 0
	for {
		select {
		case _, ok := <-events:
			if !ok {
				return n, nil
			}
			n++
			t.Reset(idle) // Go 1.23+: drain kerak emas
		case <-t.C:
			return n, errIdle
		}
	}
}

func main() {
	ev := make(chan int)
	go func() {
		ev <- 1
		time.Sleep(5 * time.Millisecond)
		ev <- 2
		// keyin sukut
	}()
	n, err := watch(ev, 60*time.Millisecond)
	fmt.Println(n, err)

	ev2 := make(chan int)
	go func() { ev2 <- 1; close(ev2) }()
	fmt.Println(watch(ev2, 60*time.Millisecond))
}
```

```text
2 hodisa kelmadi
1 <nil>
```

Natija vaqtga bog'liq: hodisalar orasidagi 5 ms, kutish 60 ms. Juda yuklangan mashinada birinchi qator o'zgarishi mumkin. Bu kod `go 1.23` yoki yangi `go.mod` da to'g'ri. `go 1.22` va eskida `t.Reset(idle)` dan oldin `if !t.Stop() { <-t.C }` shart edi: bu qoida eski modullarda saqlanadi. `defer t.Stop()` Go 1.23 dan GC uchun shart emas, lekin timer'ni ishlatish tugaganda to'xtatish niyatni aniq ko'rsatadi.

### AfterFunc

`time.AfterFunc(d, f)` `d` o'tgach `f` ni o'z goroutine'ida chaqiradi va `Stop` bilan bekor qilinadigan `*Timer` qaytaradi (uning `C` si `nil`). Hujjat ikki nozik joyni ta'kidlaydi: `Stop` `false` qaytarsa, `f` allaqachon alohida goroutine'da boshlangan, ammo `Stop` uning tugashini kutmaydi. `Reset` `false` qaytarganda ham oldingi `f` tugagani yoki yangi `f` u bilan bir vaqtda ishlamasligi kafolatlanmaydi. Tugashni bilish kerak bo'lsa, `f` bilan aniq sinxronlash (kanal, `WaitGroup`) shart. 43-darsdagi `context.AfterFunc` bilan farqi: u kontekst bekor qilinganda ishga tushadi, `time.AfterFunc` vaqt o'tganda.

### context.WithTimeout va timer

`context.WithTimeout` ham ichkarida timer ishlatadi, lekin vazifasi boshqa: u signalni daraxt bo'ylab tarqatadi (43-dars). Qoida: butun operatsiya uchun umumiy byudjet kerak bo'lsa `context.WithTimeout`; operatsiya ichidagi bitta kutish (retry backoff, idle-timeout, debounce) uchun `Timer`. Ikkalasi birga ishlatiladi: kutish paytida kontekst bekor qilinishiga javob beradigan `sleepCtx` shu shaklda yoziladi (keyingi bo'limdagi misolda). `time.Sleep` kontekstni tinglamaydi, shuning uchun uzoq kutishda uni `select` bilan `Timer` va `ctx.Done()` almashtiradi.

### Duration, overflow va zonalar

`Duration` `int64` nanosekund, hujjat: eng katta qiymat taxminan 290 yil. Overflow jim sodir bo'ladi: `Duration` ko'paytirish oddiy `int64` arifmetikasi. Aksincha, `Time.Sub`, `Duration.Round` va `Duration.Truncate` to'yinadi: natija sig'masa, eng katta (yoki eng kichik) `Duration` qaytadi. `Duration.Abs` uchun maxsus holat: `MinInt64` `MaxInt64` ga aylanadi.

```go run
package main

import (
	"fmt"
	"math"
	"time"
)

func main() {
	fmt.Println("max:", time.Duration(math.MaxInt64))
	fmt.Println("taxminan yil:", time.Duration(math.MaxInt64).Hours()/24/365)

	n := 10_000_000_000 // sekundlar soni (int)
	d := time.Duration(n) * time.Second
	fmt.Println("n*Second (overflow):", d, d < 0)

	// Sub to'yinadi (saturate), o'ramaydi.
	far := time.Date(3000, 1, 1, 0, 0, 0, 0, time.UTC)
	fmt.Println("Sub saturate:", far.Sub(time.Time{}) == time.Duration(math.MaxInt64))
	fmt.Println("Abs(MinInt64):", time.Duration(math.MinInt64).Abs() == time.Duration(math.MaxInt64))

	// Kasrli muddat: float orqali.
	fmt.Println(time.Duration(1.5 * float64(time.Second)))
	retries := 3
	fmt.Println(time.Duration(retries) * 200 * time.Millisecond)
}
```

```text
max: 2562047h47m16.854775807s
taxminan yil: 292.471208677536
n*Second (overflow): -2346317h47m53.709551616s true
Sub saturate: true
Abs(MinInt64): true
1.5s
600ms
```

`10^10` soniya (317 yildan ko'proq) `int64` nanosekundga sig'maydi va manfiy qiymatga o'ralib ketdi. Konfiguratsiyadan kelgan son uchun yuqori chegarani tekshiring. Konstantalar (`10_000_000_000 * time.Second`) esa kompilyatsiya vaqtida overflow xatosini beradi; xavfli joy aynan o'zgaruvchi.

Vaqt zonalari: `time.LoadLocation(name)` IANA bazasidan zonani yuklaydi. Hujjatga ko'ra `""` yoki `"UTC"` UTC, `"Local"` Local qaytaradi, qolganini quyidagi joylardan tartib bilan qidiradi: `ZONEINFO` muhit o'zgaruvchisi, Unix'da tizimning standart joyi, `$GOROOT/lib/time/zoneinfo.zip`, import qilingan bo'lsa `time/tzdata`. Minimal konteyner (scratch, distroless) tizim bazasiga ega bo'lmasligi mumkin, shuning uchun servisga `import _ "time/tzdata"` qo'shish ishonchli (binar kattalashadi).

```go run
package main

import (
	"fmt"
	"time"
	_ "time/tzdata"
)

func main() {
	ny, err := time.LoadLocation("America/New_York")
	if err != nil {
		panic(err)
	}
	tk, _ := time.LoadLocation("Asia/Tashkent")

	// 2024-03-10 da New York'da DST boshlanadi (02:00 -> 03:00).
	day := time.Date(2024, 3, 9, 12, 0, 0, 0, ny)
	fmt.Println("AddDate(0,0,1):", day.AddDate(0, 0, 1))
	fmt.Println("Add(24h):      ", day.Add(24*time.Hour))

	utc := time.Date(2024, 3, 9, 17, 0, 0, 0, time.UTC)
	fmt.Println(utc.In(tk))
	fmt.Println(utc.In(ny))

	_, err = time.LoadLocation("Mars/Olympus")
	fmt.Println(err)
}
```

```text
AddDate(0,0,1): 2024-03-10 12:00:00 -0400 EDT
Add(24h):       2024-03-10 13:00:00 -0400 EDT
2024-03-09 22:00:00 +0500 +05
2024-03-09 12:00:00 -0500 EST
unknown time zone Mars/Olympus
```

`AddDate` "ertaga shu soat" ma'nosida, `Add(24*time.Hour)` esa aynan 24 soat: DST o'tishida ular bir soatga farq qiladi. Hujjat ham aytadi: AddDate `Location`dan foydalanib kalendar davrlarini hisoblaydi. Hisob-kitoblar uchun UTC'da saqlang va zonani faqat ko'rsatishda qo'llang. `Time` JSON/Gob orqali faqat offsetni saqlaydi, zona nomini emas (hujjat), shuning uchun DST ma'lumoti yo'qoladi.

## Misol: vaqtni testlash

Vaqtga bog'liq kod uchun ikki yo'l bor. Birinchisi `testing/synctest` (Go 1.25): bubble ichida soxta soat, `Sleep` va timer bilan to'g'ridan-to'g'ri yozilgan kod tezlashadi; bu 52-darsda. Ikkinchisi soatni inyeksiya qilish (clock injection): kod `time.Now()` ni to'g'ridan-to'g'ri chaqirmaydi, `Clock` interface yoki `now func() time.Time` oladi. Bu har versiyada ishlaydi va 100 Go Mistakes #86 (testda sleep) va #87 (vaqt API) bilan mos. Kamchiligi: har vaqtga bog'liq joy uchun parametr qo'shish kerak va timer'lar baribir haqiqiy soatda ishlaydi, ularni inyeksiya qilinadigan soat qamrab olmaydi.

```go run
package main

import (
	"context"
	"fmt"
	"time"
)

// Clock vaqt manbasini inyeksiya qilish uchun.
type Clock interface{ Now() time.Time }

type fakeClock struct{ t time.Time }

func (f *fakeClock) Now() time.Time          { return f.t }
func (f *fakeClock) Advance(d time.Duration) { f.t = f.t.Add(d) }

// session muddati tugash vaqtini Clock orqali tekshiradi.
type session struct {
	expires time.Time
}

func (s session) valid(c Clock) bool { return c.Now().Before(s.expires) }

// sleepCtx kutish paytida ctx bekor qilinishiga javob beradi.
func sleepCtx(ctx context.Context, d time.Duration) error {
	t := time.NewTimer(d)
	defer t.Stop()
	select {
	case <-t.C:
		return nil
	case <-ctx.Done():
		return context.Cause(ctx)
	}
}

func main() {
	fc := &fakeClock{t: time.Date(2025, 1, 1, 9, 0, 0, 0, time.UTC)}
	s := session{expires: fc.Now().Add(30 * time.Minute)}
	fmt.Println("boshida:", s.valid(fc))
	fc.Advance(29 * time.Minute)
	fmt.Println("29 daqiqadan keyin:", s.valid(fc))
	fc.Advance(time.Minute)
	fmt.Println("30 daqiqadan keyin:", s.valid(fc))

	ctx, cancel := context.WithCancel(context.Background())
	cancel()
	start := time.Now()
	err := sleepCtx(ctx, time.Hour)
	fmt.Println(err, "| tez qaytdi:", time.Since(start) < time.Second)
	fmt.Println(sleepCtx(context.Background(), time.Millisecond))
}
```

```text
boshida: true
29 daqiqadan keyin: true
30 daqiqadan keyin: false
context canceled | tez qaytdi: true
<nil>
```

Soxta soat bilan "30 daqiqadan keyin" holati bir lahzada tekshirildi, sleep ham, flaky natija ham yo'q. Aynan chegarada (`expires` ga teng lahza) `Before` `false` beradi: muddat tugadi. `sleepCtx` bekor qilingan kontekst bilan bir soatlik kutishni kutmadi. Imkon bo'lsa, `time.Sleep` o'rniga bunday yordamchi yozing, shunda servis to'xtatilganda kutish ham uziladi (41 va 43-darslar).

## Qachon qo'llamaslik kerak

- Vaqtni o'lchash uchun `time.Now().Unix()` ni ayirmang: Unix vaqti monotonic o'qishsiz, wall clock sakrashiga ta'sirlanadi. O'lchash uchun `time.Since`.
- `Time` ni map kaliti yoki `==` bilan solishtirish uchun ishlatmang: `Location` va monotonic o'qish ta'sir qiladi. `Equal`, yoki kalit uchun `UnixNano` yoki `t.Round(0).UTC()`.
- Kalendar davrlari (kunlik hisobot, oylik to'lov) uchun `Add(24*time.Hour)` ishlatmang: DST bu yerda xato beradi. `AddDate` va zonani aniq belgilang.
- Ko'p marta qayta ishlatiladigan va murakkab sinxronizatsiyali timer kodi o'rniga bitta `context` yoki `ticker` yetarli bo'lsa, qo'lda `Reset` zanjirini yozmang. `Reset` ga ishonishdan oldin `go.mod` dagi `go` satri 1.23.0 yoki yangi ekanini tekshiring, aks holda eski kanal semantikasi ishlaydi.
- `time.Tick` tashqi tomondan to'xtatib bo'lmaydigan ticker bermaydi; to'xtatish kerak bo'lgan ishda `NewTicker` va `Stop`. Hujjat Go 1.23 dan GC bu holda ham sizdirmaydi deydi, lekin ticker abadiy tick yuboraveradi.
- Haqiqiy soatga bog'liq testlarda `Sleep` bilan natija kutmang. Soatni inyeksiya qiling yoki `testing/synctest` ishlating (52-dars).
- Timer aniqligiga ishonmang: hujjat Unix'da ~1 ms, yangi Windows'da ~0,5 ms deydi. Mikrosekundli rejalashtirish uchun `time` paketi mos emas.

## Stack'da: Node.js/TypeScript bilan solishtirish

- `setTimeout(fn, ms)` va `clearTimeout` taxminan `AfterFunc` va `Stop` ga to'g'ri keladi, lekin Go'da `f` alohida goroutine'da ishlaydi va `Stop` uning tugashini kutmaydi: bu data race manbai bo'lishi mumkin, Node.js'da callback bitta oqimda ketma-ket bajariladi.
- `setInterval` ning Go'dagi muqobili `Ticker`: u chaqiruv sekin bo'lsa to'planmaydi, tick'ni tashlaydi; Node.js'da esa intervalni o'zingiz qo'lda qayta rejalashtirasiz.
- `Date.now()` wall clock, `performance.now()` monotonic. Go'da ikkalasi bitta `Time` ichida; Node.js'dan kelgan dasturchi `Date.now()` ayirmasiga ishonib qolgan joyda, Go'da `time.Since` o'zi to'g'ri tanlaydi.
- Node.js'da `AbortSignal.timeout(ms)` Go'dagi `context.WithTimeout` ga mos keladi; ikkalasi ham ichkarida timer ishlatadi.
- Jest'dagi `jest.useFakeTimers()` ning Go'dagi analogi `testing/synctest` (52-dars); undan oldin esa `Clock` interface yoki `now func()` inyeksiyasi. Bu servislarda Postgres `now()` bilan app soati farqini ham eslang: TTL ni qaysi soat bo'yicha hisoblashni tanlang va bitta manbaga yopishing.
- Servisda ikki qatlamli qoida: operatsiya byudjeti `ctx` bilan (43-dars), operatsiya ichidagi kutish `Timer` bilan, rate limiting'dagi `Ticker` esa 51-darsdagi token bucket kabi yuqori darajali abstraksiyaning ichida.

## Xulosa

- `time.Now()` wall va monotonic o'qishni saqlaydi; `Sub`, `Since`, `Until`, `Before` monotonic o'qishni ishlatadi. `Round(0)`, `UTC`, `In`, serializatsiya uni olib tashlaydi, `==` esa `Location` va monotonic o'qishni ham solishtiradi, shuning uchun `Equal` ishlating.
- Go 1.23 (`go.mod` da `go 1.23.0`+): timer kanali buferlanmagan, `Stop` va `Reset` dan keyin eskirgan qiymat kelmaydi, drain kerak emas, havolasiz timer va ticker GC'ga yaroqli. Eski modullarda `GODEBUG=asynctimerchan=1` kabi eski xatti-harakat.
- `time.After` tsiklda Go 1.23 dan oldin timer'larni ushlab turardi; hozir sizmaydi, lekin tez-tez qaytariladigan kutish uchun bitta `Timer` va `Reset` arzonroq.
- `AfterFunc` `f` ni alohida goroutine'da chaqiradi; `Stop` yoki `Reset` `false` qaytarsa `f` tugashi kafolatlanmaydi, kerak bo'lsa o'zingiz sinxronlang.
- `Duration` overflow jim: o'zgaruvchi * `time.Second` ni tekshiring; `Sub` va `Round` to'yinadi. Kalendar uchun `AddDate` va zona, hisob-kitob uchun UTC, serverda `time/tzdata`.
- Vaqtni testlash: soatni inyeksiya qiling yoki `testing/synctest` (52-dars); `time.Sleep` bilan natija kutmang.
