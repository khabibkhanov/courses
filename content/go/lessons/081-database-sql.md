---
n: 81
slug: database-sql
title: "database/sql: pool, context va so'rov hayoti"
summary: "sql.DB connection pool qanday ishlaydi va nega yopilmagan Rows havzani bo'g'adi, context bilan so'rov muddati va havzadagi kutish, db.Conn va Stats hisoblagichlari, prepared statement'lar, NULL va ErrNoRows bilan ishlash."
duration: 40
sources:
  - id: pkg-database-sql
    note: "sql.DB havza, SetMaxOpenConns/SetMaxIdleConns/SetConnMaxLifetime, Rows.Close va Rows.Err, Stmt, ErrNoRows, sql.Null, DBStats"
  - id: 100go
    note: "#78 \"Common SQL mistakes\" va #79 \"Not closing transient resources\" (sql.Rows ham)"
quiz:
  - q: "`sql.DB` nima?"
    options:
      - "Bitta ma'lumotlar bazasi ulanishi; goroutine'lar uni mutex orqali navbat bilan ishlatadi"
      - "Bir vaqtda ishlatishga xavfsiz ulanishlar havzasi (pool) uchun tutqich"
      - "Har so'rovda yangi ulanish ochib, so'rov tugashi bilan uni yopadigan yordamchi obyekt"
      - "Bitta tranzaksiya holatini saqlaydigan va Commit'dan keyin yaroqsiz bo'ladigan obyekt"
    answer: 1
    explain: "sql.DB ko'p goroutine'dan bir vaqtda ishlatilishi uchun yozilgan va ichida ulanishlar havzasini boshqaradi. Har so'rovda sql.Open/Close qilish havzani yo'qqa chiqaradi. Lokal sinovda ikki so'rov ikki real ulanish ochdi va qayta ishlatdi."
  - q: "`MaxOpenConns=2` bilan ikki `Rows` yopilmay qoldi. Uchinchi `QueryContext(ctx100ms, ...)` nima beradi?"
    options:
      - "Limitdan tashqari uchinchi ulanish ochadi va so'rovni darhol bajaradi"
      - "Kutmasdan darhol `sql.ErrConnDone` xatosini qaytaradi"
      - "Bo'sh ulanishni kutadi va `context deadline exceeded` bilan tugaydi"
      - "Eng eski `Rows` ni majburan yopadi va uning ulanishini uchinchi so'rovga beradi"
    answer: 2
    explain: "Havza to'lganda chaqiruv bo'sh ulanishni kutadi, context tugasa kutish bekor bo'ladi. Lokal chiqish: 'context deadline exceeded', open=2 inUse=2, waitCount=1. Sabab: Rows.Close chaqirilmagan."
  - q: "`for rows.Next() { ... }` tugagach nega `rows.Err()` tekshiriladi?"
    options:
      - "Next() false bo'lishi qatorlar tugaganini ham, o'qish xatosini ham bildirishi mumkin"
      - "Err() chaqirilgandagina ulanish havzaga qaytadi, aks holda u band qoladi"
      - "Err() aslida Close() vazifasini bajaradi va natija to'plamini yopadi"
      - "Tekshirish ortiqcha: o'qishda xato bo'lsa, Next() o'zi panic qiladi"
    answer: 0
    explain: "Next false qaytargach, iteratsiya normal tugaganmi yoki yarim yo'lda uzilganmi, Rows.Err() ga qarab bilinadi. Tekshirilmasa, qisman natija to'liq deb qabul qilinadi. Rows.Close esa alohida: ulanishni havzaga qaytarish uchun kerak (defer bilan)."
  - q: "`db.QueryRowContext(ctx, q).Scan(&id)` qator topmadi va `sql.ErrNoRows` qaytdi. Bu xatoni qanday ishlash to'g'ri?"
    options:
      - "500 qaytarish: Scan'dan kelgan istalgan xato tizim nosozligi hisoblanadi"
      - "`errors.Is` bilan ajratib, 'topilmadi' (404) yoki bo'sh natija deb ishlash"
      - "Xatoni e'tiborsiz qoldirish: `id` nol qolgani yozuv yo'qligini bildiradi"
      - "So'rovni kutib qayta yuborish: qator keyingi urinishda paydo bo'ladi"
    answer: 1
    explain: "ErrNoRows normal biznes holat (yozuv yo'q), infratuzilma xatosi emas. Uni errors.Is bilan tekshirib, domen xatosiga o'tkazing; chunki boshqa xatolarni (ulanish, timeout) 'topilmadi' deb yashirmaslik kerak."
  - q: "`stmt, _ := db.PrepareContext(ctx, q)` bir marta yaratildi va 50 goroutine uni bir vaqtda `stmt.ExecContext` bilan ishlatyapti. Hujjatga ko'ra nima to'g'ri?"
    options:
      - "Stmt bitta goroutine uchun; 50 goroutine uni bir vaqtda ishlatsa data race bo'ladi"
      - "Stmt har chaqiruvda yangi ulanish ochib, SQL matnini o'sha yerda qayta prepare qiladi"
      - "Stmt o'zi prepare qilingan bitta ulanishga bog'lanadi va chaqiruvlar unda navbat kutadi"
      - "Bir vaqtda ishlatishga xavfsiz, kerak bo'lsa boshqa ulanishda qayta prepare qiladi"
    answer: 3
    explain: "database/sql hujjati: Stmt ko'p goroutine uchun xavfsiz va DB'da prepare qilingan bo'lsa yangi ulanishda o'zi qayta prepare qiladi (darsdagi dasturda band ulanish bilan ikkinchi ulanishda prepare soni 1 dan 2 ga o'sdi). Tx yoki Conn'da prepare qilingan Stmt esa bitta ulanishga bog'liq."
  - q: "Bazada `plate` ustuni NULL bo'lishi mumkin. `var plate string; row.Scan(&plate)` NULL qatorda nima beradi va nima bilan tuzatiladi?"
    options:
      - "Scan bo'sh satr yozib, xatosiz qaytadi, shuning uchun tuzatish talab qilinmaydi"
      - "Scan panic beradi; uni `recover` bilan ushlab, qiymatni bo'sh deb olish kerak"
      - "Scan xato qaytaradi; `sql.Null[string]` yoki `*string` ishlatiladi"
      - "Scan NULL qatorni jimgina o'tkazadi; keyingi qatorni o'qish uchun `Next` kerak"
    answer: 2
    explain: "Darsdagi dasturda Scan NULL'ni oddiy string'ga o'qishda xato qaytardi, `sql.Null[string]` bilan esa xatosiz `Valid=false` chiqdi. Xatoni e'tiborsiz qoldirmang: bo'sh satr va NULL boshqa narsalar."
task:
  title: "Rows oqishini to'g'rilash"
  prompt: |
    `firstOver` funksiyasi `sensors` jadvalidan birinchi `limit` dan katta ko'rsatkichni qaytaradi, lekin `Rows` ni yopmaydi va `rows.Err()` ni tekshirmaydi. `MaxOpenConns=2` bo'lgani uchun uchinchi chaqiruvdan keyin so'rovlar `context deadline exceeded` bilan to'xtaydi.

    Funksiyani to'g'rilang:
    - `defer rows.Close()` qo'shing;
    - sikl tugagach `rows.Err()` ni tekshiring;
    - kutilgan natija: to'rtala chaqiruv ham `qiymat=30 xato=<nil>`, oxirida `band ulanishlar: 0`.
  lang: go
  starter: |
    package main

    import (
        "context"
        "database/sql"
        "database/sql/driver"
        "errors"
        "fmt"
        "io"
        "time"
    )

    // Soxta driver: har so'rov 5 qator qaytaradi (1..5).
    type drv struct{}

    func (drv) Open(string) (driver.Conn, error)               { return conn{}, nil }
    func (d drv) Connect(context.Context) (driver.Conn, error) { return conn{}, nil }
    func (d drv) Driver() driver.Driver                        { return d }

    type conn struct{}

    func (conn) Prepare(string) (driver.Stmt, error) { return nil, errors.New("yo'q") }
    func (conn) Close() error                        { return nil }
    func (conn) Begin() (driver.Tx, error)           { return nil, errors.New("yo'q") }
    func (conn) QueryContext(context.Context, string, []driver.NamedValue) (driver.Rows, error) {
        return &rows{}, nil
    }

    type rows struct{ i int }

    func (*rows) Columns() []string { return []string{"fuel"} }
    func (*rows) Close() error      { return nil }
    func (r *rows) Next(dst []driver.Value) error {
        if r.i == 5 {
            return io.EOF
        }
        r.i++
        dst[0] = int64(r.i * 10)
        return nil
    }

    // firstOver birinchi `limit` dan katta datchik ko'rsatkichini qaytaradi.
    func firstOver(ctx context.Context, db *sql.DB, limit int) (int, error) {
        rows, err := db.QueryContext(ctx, "select fuel from sensors")
        if err != nil {
            return 0, err
        }
        for rows.Next() {
            var fuel int
            if err := rows.Scan(&fuel); err != nil {
                return 0, err
            }
            if fuel > limit {
                return fuel, nil
            }
        }
        return 0, sql.ErrNoRows
    }

    func main() {
        db := sql.OpenDB(drv{})
        defer db.Close()
        db.SetMaxOpenConns(2)

        for i := 1; i <= 4; i++ {
            // Dastlabki ikki chaqiruvda ctx bekor qilinmaydi; keyingilarida 100ms muddat bor.
            ctx, cancel := context.Background(), func() {}
            if i > 2 {
                ctx, cancel = context.WithTimeout(ctx, 100*time.Millisecond)
            }
            v, err := firstOver(ctx, db, 25)
            cancel()
            fmt.Printf("chaqiruv %d: qiymat=%d xato=%v\n", i, v, err)
        }
        fmt.Println("band ulanishlar:", db.Stats().InUse)
    }
  solution: |
    package main

    import (
        "context"
        "database/sql"
        "database/sql/driver"
        "errors"
        "fmt"
        "io"
        "time"
    )

    // Soxta driver: har so'rov 5 qator qaytaradi (1..5).
    type drv struct{}

    func (drv) Open(string) (driver.Conn, error)               { return conn{}, nil }
    func (d drv) Connect(context.Context) (driver.Conn, error) { return conn{}, nil }
    func (d drv) Driver() driver.Driver                        { return d }

    type conn struct{}

    func (conn) Prepare(string) (driver.Stmt, error) { return nil, errors.New("yo'q") }
    func (conn) Close() error                        { return nil }
    func (conn) Begin() (driver.Tx, error)           { return nil, errors.New("yo'q") }
    func (conn) QueryContext(context.Context, string, []driver.NamedValue) (driver.Rows, error) {
        return &rows{}, nil
    }

    type rows struct{ i int }

    func (*rows) Columns() []string { return []string{"fuel"} }
    func (*rows) Close() error      { return nil }
    func (r *rows) Next(dst []driver.Value) error {
        if r.i == 5 {
            return io.EOF
        }
        r.i++
        dst[0] = int64(r.i * 10)
        return nil
    }

    // firstOver birinchi `limit` dan katta datchik ko'rsatkichini qaytaradi.
    func firstOver(ctx context.Context, db *sql.DB, limit int) (int, error) {
        rows, err := db.QueryContext(ctx, "select fuel from sensors")
        if err != nil {
            return 0, err
        }
        defer rows.Close()
        for rows.Next() {
            var fuel int
            if err := rows.Scan(&fuel); err != nil {
                return 0, err
            }
            if fuel > limit {
                return fuel, nil
            }
        }
        if err := rows.Err(); err != nil {
            return 0, err
        }
        return 0, sql.ErrNoRows
    }

    func main() {
        db := sql.OpenDB(drv{})
        defer db.Close()
        db.SetMaxOpenConns(2)

        for i := 1; i <= 4; i++ {
            // Dastlabki ikki chaqiruvda ctx bekor qilinmaydi; keyingilarida 100ms muddat bor.
            ctx, cancel := context.Background(), func() {}
            if i > 2 {
                ctx, cancel = context.WithTimeout(ctx, 100*time.Millisecond)
            }
            v, err := firstOver(ctx, db, 25)
            cancel()
            fmt.Printf("chaqiruv %d: qiymat=%d xato=%v\n", i, v, err)
        }
        fmt.Println("band ulanishlar:", db.Stats().InUse)
    }
  solutionNotes: |
    - Funksiya ichida erta `return` bor: `rows` ochiq qolgan, ulanish havzaga qaytmaydi. `defer rows.Close()` har chiqish yo'lini yopadi.
    - Dastlabki ikki chaqiruvda `context.Background()` ishlatildi, shuning uchun ctx bekor qilinishi Rows'ni yopib qo'ymadi va oqish ko'rinib qoldi. Bekor qilinadigan context ko'pincha oqishni yashiradi, lekin havzani vaqtincha bo'g'adi.
    - `rows.Err()` Next() false qaytgandan keyin chaqiriladi: iteratsiya xato bilan uzilgan bo'lishi mumkin.
    - Lokal tekshiruv: starter 3 va 4 chaqiruvda `context deadline exceeded` va InUse=2 berdi; yechimda hammasi muvaffaqiyatli, InUse=0. Soxta driver ishlatildi, haqiqiy Postgres emas.
  checklist:
    - "`defer rows.Close()` so'rovdan keyin darhol qo'yilgan"
    - "`rows.Err()` sikldan keyin tekshiriladi"
    - "To'rtala chaqiruv muvaffaqiyatli, `InUse` oxirida 0"
    - "Funksiyadagi barcha chiqish yo'llari ulanishni qaytaradi"
    - "`go vet` ogohlantirishsiz o'tadi"
---

## Muammo

Ma'lumotlar bazasiga ulanish "bir qator kod" bo'lib ko'rinadi, lekin ishlab chiqarishdagi eng ko'p uchraydigan to'xtashlarning manbai shu. Odatiy holat: yuk oshgach servis sekinlashadi, so'ng hamma so'rov osilib qoladi. Baza sog'lom, CPU bo'sh, lekin ilova ichidagi havzada bo'sh ulanish yo'q: kimdir `Rows` ni yopmagan, kimdir tranzaksiyani commit/rollback qilmagan, kimdir `context` bermagan. 100 Go Mistakes kitobida bu #78 (SQL ning umumiy xatolari) va #79 (vaqtinchalik resurslarni yopmaslik, `sql.Rows` ham shu qatorda) sifatida keladi.

Node.js'da `pg` kutubxonasi `Pool` beradi va `client.release()` ni unutish xuddi shu natijani beradi. Go'da farq shuki, `database/sql` havzani standart qiladi va uni ko'rinmas boshqaradi: `*sql.DB` bitta ulanish emas, ulanishlar havzasi. Bu darsda havzaning xatti-harakatini real sonlar bilan ko'ramiz: sozlamalar, `Stats`, `Rows` hayot sikli, `context` va havzadagi kutish, prepared statement'lar, NULL va `ErrNoRows`.

Tranzaksiya yordamchisi (`withTx`), izolyatsiya, qayta urinish, migratsiyalar va pgx 82-darsda.

Sandbox'da Postgres yo'q, shuning uchun mexanizm `database/sql/driver` interfeysi bilan yozilgan soxta driver ustida ko'rsatiladi: u haqiqiy `database/sql` havzasi bilan ishlaydi, faqat ma'lumotlar soxta. Soxta driverning xatti-harakati (masalan, Prepare soni) haqiqiy driverdan farq qilishi mumkin, shuning uchun har joyda aytib o'tiladi.

## Asosiy g'oya

### sql.DB: havza, ulanish emas

Connection pool (ulanishlar havzasi) tayyor ulanishlarni saqlab, har so'rovda yangi ulanish ochish xarajatidan qutqaradi: so'rov bo'sh ulanishni oladi va tugagach qaytaradi.

`sql.Open` ulanish ochmaydi; u havzani yaratadi. Ulanishlar kerak bo'lganda ochiladi. `*sql.DB` ko'p goroutine'dan xavfsiz ishlatiladi va umr bo'yi bitta yaratiladi. Havza to'rtta sozlama bilan boshqariladi:

- `SetMaxOpenConns(n)`: bir vaqtda ochiq ulanishlar chegarasi (default cheksiz);
- `SetMaxIdleConns(n)`: bo'sh turgan ulanishlar soni (default 2);
- `SetConnMaxLifetime(d)`: ulanishning umr bo'yi chegarasi (balansirovshchik va failover uchun);
- `SetConnMaxIdleTime(d)`: bo'sh turgan ulanish qancha yashashi.

`MaxOpenConns` bo'lmasa, yuk ostida havza bazaning `max_connections` chegarasigacha ulanish ochadi va baza o'zi yiqiladi. Uni bazaning sig'imiga va instance'lar soniga qarab belgilang.

### Havzani kuzatish: db.Stats

`db.Stats()` havzaning holatini beradi: `OpenConnections`, `InUse`, `Idle`, `WaitCount` (ulanish kutgan chaqiruvlar soni) va `WaitDuration` (jami kutish vaqti). Bu ko'rsatkichlar havza muammosini ilovadagi muammodan ajratadi: `InUse` doim chegaraga teng va `WaitCount` o'sib borsa, havza bo'g'ilgan; bu holatda bazani emas, ilovadagi oqishni (yopilmagan `Rows`, tugallanmagan tranzaksiya) yoki chegarani tekshiring. Ularni metrikaga chiqarish ishlab chiqarishdagi eng arzon himoya. `PingContext` esa ulanish borligini tekshiradi; `sql.Open` xato bermagani bazaga ulanish mumkinligini anglatmaydi, shuning uchun ishga tushganda bir marta ping qilib, readiness tekshiruviga ulash foydali.

`SetConnMaxLifetime` ning ma'nosi: balansirovshchik yoki failover ortida uzoq yashovchi ulanish eski serverga yopishib qolishi mumkin, umr chegarasi esa ulanishlarni vaqti-vaqti bilan yangilab turadi. Juda qisqa qiymat esa doimiy qayta ulanish xarajatini beradi; odatda daqiqalar o'lchovida qo'yiladi.

### Oqish: yopilmagan Rows havzani bo'g'adi

`QueryContext` `*sql.Rows` qaytaradi va ulanishni **ushlab turadi**, `Rows` yopilgunga (yoki sikl oxirigacha o'qilib, Next false qaytarmaguncha) qadar. Quyidagi dastur `MaxOpenConns=2` qilib, ikki `Rows` ni ochiq qoldiradi va uchinchi so'rovni 100 ms muddat bilan yuboradi:

```go run
package main

import (
	"context"
	"database/sql"
	"database/sql/driver"
	"errors"
	"fmt"
	"io"
	"sync/atomic"
	"time"
)

// fakeDriver faqat pool xatti-harakatini ko'rsatish uchun: ulanishlarni sanaydi.
type fakeDriver struct{ opened, closed atomic.Int32 }

func (d *fakeDriver) Open(string) (driver.Conn, error) {
	d.opened.Add(1)
	return &fakeConn{d: d}, nil
}

type fakeConn struct{ d *fakeDriver }

func (c *fakeConn) Prepare(string) (driver.Stmt, error) { return nil, errors.New("qo'llanmaydi") }
func (c *fakeConn) Close() error                        { c.d.closed.Add(1); return nil }
func (c *fakeConn) Begin() (driver.Tx, error)           { return nil, errors.New("qo'llanmaydi") }

func (c *fakeConn) QueryContext(ctx context.Context, q string, _ []driver.NamedValue) (driver.Rows, error) {
	if q == "bo'sh" {
		return &fakeRows{n: 0}, nil
	}
	return &fakeRows{n: 3}, nil
}

type fakeRows struct{ n, i int }

func (r *fakeRows) Columns() []string { return []string{"vehicle_id"} }
func (r *fakeRows) Close() error      { return nil }
func (r *fakeRows) Next(dest []driver.Value) error {
	if r.i >= r.n {
		return io.EOF
	}
	r.i++
	dest[0] = int64(r.i)
	return nil
}

func stats(label string, db *sql.DB) {
	s := db.Stats()
	fmt.Printf("%-34s open=%d inUse=%d idle=%d waitCount=%d\n", label, s.OpenConnections, s.InUse, s.Idle, s.WaitCount)
}

func main() {
	drv := &fakeDriver{}
	db := sql.OpenDB(dbConnector{drv})
	defer db.Close()
	db.SetMaxOpenConns(2)
	db.SetMaxIdleConns(2)

	ctx := context.Background()
	// Ikkita Rows ochiq qoladi (Close chaqirilmaydi): har biri bitta ulanishni ushlab turadi.
	leak1, _ := db.QueryContext(ctx, "select id from vehicles")
	leak2, _ := db.QueryContext(ctx, "select id from vehicles")
	stats("ikki Rows ochiq:", db)

	short, cancel := context.WithTimeout(ctx, 100*time.Millisecond)
	defer cancel()
	_, err := db.QueryContext(short, "select id from vehicles")
	fmt.Println("uchinchi so'rov:", err)
	stats("kutish tugagach:", db)

	leak1.Close()
	rows, err := db.QueryContext(ctx, "select id from vehicles")
	fmt.Println("Rows yopilgach: xato =", err)
	for rows.Next() {
		var id int
		rows.Scan(&id)
	}
	rows.Close()
	leak2.Close()
	stats("hammasi yopilgach:", db)
	fmt.Println("haqiqiy ulanishlar ochildi:", drv.opened.Load())

	var id int
	err = db.QueryRowContext(ctx, "bo'sh").Scan(&id)
	fmt.Println("QueryRow, qator yo'q:", err, "| ErrNoRows:", errors.Is(err, sql.ErrNoRows))
}

type dbConnector struct{ d *fakeDriver }

func (c dbConnector) Connect(context.Context) (driver.Conn, error) { return c.d.Open("") }
func (c dbConnector) Driver() driver.Driver                        { return c.d }
```

```text
ikki Rows ochiq:                   open=2 inUse=2 idle=0 waitCount=0
uchinchi so'rov: context deadline exceeded
kutish tugagach:                   open=2 inUse=2 idle=0 waitCount=1
Rows yopilgach: xato = <nil>
hammasi yopilgach:                 open=2 inUse=0 idle=2 waitCount=1
haqiqiy ulanishlar ochildi: 2
QueryRow, qator yo'q: sql: no rows in result set | ErrNoRows: true
```

Natijadan:

- Ikki ochiq `Rows` -> `inUse=2`, bo'sh ulanish yo'q.
- Uchinchi so'rov yangi ulanish ochmadi (chegara 2), kutdi va `context deadline exceeded` oldi; `waitCount=1`.
- Birinchi `Rows` yopilgach, keyingi so'rov muvaffaqiyatli bo'ldi, ya'ni ulanish havzaga qaytdi va qayta ishlatildi.
- Butun vaqt davomida faqat **2** haqiqiy ulanish ochildi.
- `QueryRowContext(...).Scan` qator topmaganda `sql.ErrNoRows` qaytardi va `errors.Is` bilan ajratildi.

Qoidalar: `QueryContext` dan keyin darhol `defer rows.Close()`; sikl tugagach `rows.Err()` tekshiriladi (Next false qaytishi qatorlar tugaganini ham, o'qish xatosini ham bildiradi); bir qator kerak bo'lsa `QueryRowContext` (u o'zi yopadi); natija kerak bo'lmasa `ExecContext`.


### Context: har chaqiruvda

Hamma metodning `Context` varianti bor (`QueryContext`, `ExecContext`, `BeginTx`, `PingContext`). Context muddati ikki narsani bekor qiladi: bazadagi so'rovni (driver qo'llab-quvvatlasa) va havzadagi **kutishni** (yuqoridagi misol). Qoidalar: so'rov kontekstini HTTP so'rovdan oling (`r.Context()`), shunda mijoz ketsa so'rov to'xtaydi; har chaqiruvga o'z muddatini qo'ying; fon ishlari uchun alohida kontekst. Kontekstsiz variantlar (`Query`, `Exec`) faqat tez skriptlar uchun.


## Chuqurroq: Conn, prepared statement va xatolar

### db.Conn va Stats hisoblagichlari

Ba'zan bir nechta so'rov bitta sessiyada bajarilishi kerak (vaqtinchalik jadval, sessiya darajasidagi sozlama, advisory lock). `db.Conn(ctx)` bitta ulanishni ajratib beradi, hujjat bo'yicha unga ketma-ket yuborilgan so'rovlar bir xil ma'lumotlar bazasi sessiyasida bajariladi va `Conn.Close` uni havzaga qaytarishi shart. `Conn` ham `Rows` kabi unutilsa havzani bo'g'adi. `DBStats` da yana uchta hisoblagich bor: `MaxIdleClosed`, `MaxIdleTimeClosed`, `MaxLifetimeClosed`. Birinchisi tez o'sib borsa, bo'sh ulanishlar chegarasi (`SetMaxIdleConns`, hujjatga ko'ra hozircha default 2) yukka kichik: har to'lqinda ortiqcha ulanishlar yopilib, keyin qayta ochiladi. Bir qoida ham bor: `MaxOpenConns` noldan katta va `MaxIdleConns` dan kichik bo'lsa, idle chegarasi avtomatik `MaxOpenConns` ga tushiriladi.

Tranzaksiya ham havzadan bitta ulanishni oladi; u bilan bog'liq nozikliklar (tranzaksiya ichida `db` ishlatish, `ErrTxDone`, context hayoti) 82-darsda.

### Prepared statement: kim prepare qiladi

Prepared statement serverda so'rovni oldindan tahlil qilib, keyin faqat parametrlarni yuboradi. `database/sql` da ikki yo'l bor:

- `db.QueryContext(ctx, "... $1", id)` kabi to'g'ridan-to'g'ri chaqiruv. Bu yerda prepare qilinadimi yoki yo'qmi, driverga bog'liq. Soxta drayverimiz faqat `Prepare` ni qo'llaydi, shuning uchun `database/sql` har chaqiruvda prepare, bajarish va yopishni qiladi (pastdagi dasturda 3 chaqiruv, 3 prepare). Bevosita bajarishni qo'llaydigan drayverlarda (`driver.QueryerContext`, `driver.ExecerContext`) bunday qo'shimcha prepare bo'lmasligi mumkin; buni biz haqiqiy drayverda tekshirmadik.
- `db.PrepareContext(ctx, q)` bilan olingan `*sql.Stmt`. Hujjat: `Stmt` bir vaqtda ko'p goroutine'dan ishlatishga xavfsiz; `DB` da prepare qilingan bo'lsa u DB yashar ekan ishlaydi va yangi ulanishga o'tganda o'zini qayta prepare qiladi. `Tx` yoki `Conn` da prepare qilinsa, u bitta ulanishga abadiy bog'liq va ulanish yopilgach ishlamaydi. `Stmt` server resursini ushlaydi, shuning uchun `Close` shart; hujjat misoli `defer stmt.Close()` ni ko'rsatadi va jarayon boshida bir marta yaratishni tavsiya qiladi.

Amaliy qoida: bir xil so'rovni tsiklda yuz marta yuborsangiz `Stmt` foydali. Ko'p turli so'rov uchun har biriga `Stmt` saqlash ulanishlar va server xotirasini oshiradi. PgBouncer kabi transaction pooling ortida prepared statement muammo tug'diradi; pgx tomoni 82-darsda.

### NULL, ErrNoRows va xatolarni ajratish

- `Scan` NULL'ni `string` yoki `int` ga o'qiy olmaydi va xato qaytaradi. Variantlar: `sql.Null[T]` (Go 1.22 dan, `Valid` maydoni bilan; hujjatda `NullString` va boshqa eski tiplar ham bor), yoki `*string` ko'rsatkichi, yoki SQL'da `coalesce`. Ustun NULL bo'lishi mumkinligini sxemadan biling.
- `QueryRowContext(...).Scan` qator topmasa `sql.ErrNoRows` qaytaradi. Bu normal holat; `errors.Is(err, sql.ErrNoRows)` bilan domen xatosiga o'tkazing. `Query` (ko'p qator) bo'sh natijada xato bermaydi: `Next` darrov false qaytaradi.
- `sql.ErrConnDone`: allaqachon havzaga qaytarilgan ulanish ustida amal. `context.DeadlineExceeded` va `context.Canceled`: muddat tugadi yoki mijoz ketdi; bularni "baza xatosi" deb alohida hisoblang, chunki sabab ko'pincha havzadagi kutish yoki sekin so'rov.
- Boshqa xatolar driverdan keladi (Postgres xatolari 82-darsda). Xatolarni bitta joyda domen xatolariga o'tkazing: `ErrNoRows` -> "topilmadi", timeout -> "vaqt tugadi", qolgani -> ichki xato. "Topilmadi" bilan ulanish xatosini aralashtirish eng qimmat xato.

## Misol: prepared statement, NULL va topshiriq boshlanishi

Dastur soxta drayver bilan prepare sonini sanaydi (Go 1.24.7). U faqat standart kutubxonaga tayanadi:

```go run
package main

import (
	"context"
	"database/sql"
	"database/sql/driver"
	"errors"
	"fmt"
	"io"
	"sync/atomic"
)

// prepDriver faqat Prepare'ni qo'llaydi: database/sql har chaqiruvda
// prepare qilib, bajarib, yopishi ko'rinadi.
type prepDriver struct{ prepares, execs atomic.Int32 }

func (d *prepDriver) Connect(context.Context) (driver.Conn, error) { return &prepConn{d}, nil }
func (d *prepDriver) Driver() driver.Driver                        { return d }
func (d *prepDriver) Open(string) (driver.Conn, error)             { return &prepConn{d}, nil }

type prepConn struct{ d *prepDriver }

func (c *prepConn) Prepare(string) (driver.Stmt, error) {
	c.d.prepares.Add(1)
	return &prepStmt{c.d}, nil
}
func (c *prepConn) Close() error              { return nil }
func (c *prepConn) Begin() (driver.Tx, error) { return nil, errors.New("qo'llanmaydi") }

type prepStmt struct{ d *prepDriver }

func (s *prepStmt) Close() error  { return nil }
func (s *prepStmt) NumInput() int { return -1 }
func (s *prepStmt) Exec([]driver.Value) (driver.Result, error) {
	s.d.execs.Add(1)
	return driver.RowsAffected(1), nil
}
func (s *prepStmt) Query([]driver.Value) (driver.Rows, error) { return &nullRows{}, nil }

// nullRows bitta qator qaytaradi, ustun qiymati NULL.
type nullRows struct{ done bool }

func (*nullRows) Columns() []string { return []string{"plate"} }
func (*nullRows) Close() error      { return nil }
func (r *nullRows) Next(dst []driver.Value) error {
	if r.done {
		return io.EOF
	}
	r.done = true
	dst[0] = nil
	return nil
}

func main() {
	d := &prepDriver{}
	db := sql.OpenDB(d)
	defer db.Close()
	ctx := context.Background()

	for i := 1; i <= 3; i++ {
		db.ExecContext(ctx, "update vehicles set odometer = odometer + 1 where id = $1", i)
	}
	fmt.Printf("db.ExecContext x3: prepare=%d exec=%d\n", d.prepares.Load(), d.execs.Load())

	d.prepares.Store(0)
	d.execs.Store(0)
	stmt, _ := db.PrepareContext(ctx, "update vehicles set odometer = odometer + 1 where id = $1")
	for i := 1; i <= 3; i++ {
		stmt.ExecContext(ctx, i)
	}
	fmt.Printf("Stmt x3:           prepare=%d exec=%d\n", d.prepares.Load(), d.execs.Load())

	// Stmt band ulanishda bo'lsa, ikkinchi ulanishda o'zini qayta prepare qiladi.
	rows, _ := stmt.QueryContext(ctx, 7)
	stmt.ExecContext(ctx, 8)
	rows.Close()
	fmt.Printf("Stmt, 2 ulanish:   prepare=%d, ochiq ulanishlar=%d\n", d.prepares.Load(), db.Stats().OpenConnections)
	stmt.Close()

	var plate string
	err := db.QueryRowContext(ctx, "select plate from vehicles where id = $1", 1).Scan(&plate)
	fmt.Println("NULL -> string:", err)
	var maybe sql.Null[string]
	err = db.QueryRowContext(ctx, "select plate from vehicles where id = $1", 1).Scan(&maybe)
	fmt.Printf("NULL -> sql.Null[string]: err=%v valid=%v\n", err, maybe.Valid)
}
```

```text
db.ExecContext x3: prepare=3 exec=3
Stmt x3:           prepare=1 exec=3
Stmt, 2 ulanish:   prepare=2, ochiq ulanishlar=2
NULL -> string: sql: Scan error on column index 0, name "plate": converting NULL to string is unsupported
NULL -> sql.Null[string]: err=<nil> valid=false
```

Natijadan:

- Faqat `Prepare` qo'llaydigan driverda uchta `db.ExecContext` uchta prepare berdi; `Stmt` bilan bitta prepare uchta bajarishga yetdi.
- Birinchi ulanish ochiq `Rows` bilan band bo'lganda, `stmt.ExecContext` ikkinchi ulanishda ishladi va `Stmt` o'zini u yerda qayta prepare qildi (prepare=2). Havzada ikki ulanish ochiq.
- NULL oddiy `string` ga o'qilmadi, `sql.Null[string]` bilan o'qildi.

Topshiriqdagi funksiya shu darsning asosiy xatosini ko'rsatadi: `Rows` yopilmagan. Boshlang'ich versiya:

```text
chaqiruv 1: qiymat=30 xato=<nil>
chaqiruv 2: qiymat=30 xato=<nil>
chaqiruv 3: qiymat=0 xato=context deadline exceeded
chaqiruv 4: qiymat=0 xato=context deadline exceeded
band ulanishlar: 2
```

To'g'rilangan versiya:

```text
chaqiruv 1: qiymat=30 xato=<nil>
chaqiruv 2: qiymat=30 xato=<nil>
chaqiruv 3: qiymat=30 xato=<nil>
chaqiruv 4: qiymat=30 xato=<nil>
band ulanishlar: 0
```

## Qachon qo'llamaslik kerak

- **ORM har doim kerak deb o'ylamang**: oddiy CRUD uchun `database/sql` yoki pgx + qo'lda SQL aniq va tez. ORM (yoki `sqlc` kabi generator) katta sxema va ko'p so'rov bo'lganda ma'noli; kod generatori qo'lda yozilgan Scan xatolarini kamaytiradi.
- **Katta `MaxOpenConns`**: "ko'proq ulanish tezroq" emas. Postgres uchun ulanish og'ir (jarayon), ortiqcha ulanish kontekst almashinuvini oshiradi. 20 instance x 50 ulanish = 1000 ulanish bazani bo'g'adi; PgBouncer yoki kichik havza ko'pincha yaxshiroq.
- **Har so'rovga alohida `Stmt`**: prepare qilib, bir marta ishlatib tashlash ikki aylanish va server resursi. Bir martalik so'rov uchun to'g'ridan-to'g'ri `QueryContext`.
- **`SELECT *` va `Scan` tartibiga tayanish**: ustunlar o'zgarsa sinadi; ustunlarni aniq yozing.
- **Kontekstsiz chaqiruvlar**: yuqori yuklangan servisda cheksiz kutish zanjirli to'xtashga olib keladi.
- **`db.Conn` ni unutish**: `Conn` ham `Rows` kabi havzani bo'g'adi; faqat sessiya holati kerak bo'lganda oling va tez qaytaring.
- **Havzani sinov uchun yangidan yaratish**: har testda ulanish ochish sekin; umumiy havza yoki tranzaksiya ichida rollback qiluvchi test yordamchisi ishlating.

## Stack'da: Node.js/TypeScript bilan solishtirish

Node.js'da `pg.Pool` va `pool.query()` o'zi ulanishni qaytaradi, lekin `pool.connect()` bilan olingan `client.release()` ni unutish xuddi Go'dagi `Rows.Close` unutilishiga teng. Node'da so'rov bekor qilish (`AbortController`) ko'pincha qo'lda; Go'da `context` har metodda bor. TypeORM yoki Prisma havzani yashirin boshqaradi va sozlamasi `poolSize` kabi nomlar bilan chiqadi; Go'da `SetMaxOpenConns` shu o'rinda turadi, lekin default cheksiz, shuning uchun uni o'zingiz qo'yishingiz shart. Go'da qo'shimcha xavf: `*sql.DB` ni qiymat sifatida nusxalash yoki har so'rovda `sql.Open` chaqirish; havza umr bo'yi bitta bo'lishi kerak.

Servis uchun andoza:

- Bitta `*sql.DB`, `main` da yaratilib, bog'liqlik sifatida uzatiladi.
- `MaxOpenConns`, `ConnMaxLifetime`, `ConnMaxIdleTime` aniq belgilangan; qiymatlar `max_connections` dan hisoblangan.
- `QueryContext` dan keyin `defer rows.Close()`, sikldan keyin `rows.Err()`.
- `sql.ErrNoRows` va driver xatolari domen xatolariga bitta joyda o'tkaziladi.
- Metrika: `db.Stats()` dagi `InUse`, `WaitCount`, `WaitDuration` monitoringga chiqariladi (88-dars); `WaitCount` o'sishi havza bo'g'ilayotganining birinchi belgisi.

## Xulosa

- `*sql.DB` ulanishlar havzasi: bir marta yaratiladi, ko'p goroutine'dan ishlatiladi; sozlamalar (`MaxOpenConns`, idle, lifetime) aniq belgilanadi.
- Yopilmagan `Rows` ulanishni ushlab turadi. Lokal sinovda ikki ochiq `Rows` havzani to'ldirdi va uchinchi so'rov `context deadline exceeded` oldi. Davo: `defer rows.Close()` va `rows.Err()`.
- Har chaqiruvga `Context`; muddat ham so'rovni, ham havzadagi kutishni bekor qiladi.
- `Stmt` ko'p goroutine uchun xavfsiz va yangi ulanishda o'zini qayta prepare qiladi, lekin `Close` talab qiladi.
- NULL uchun `sql.Null[T]`, qator yo'qligi uchun `ErrNoRows`: ikkalasi ham xato emas, domen holati. Tranzaksiya va pgx 82-darsda.
