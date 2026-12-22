class OchiqZanjir(Exception):
    pass

class CircuitBreaker:
    def __init__(self, xato_limit=3, kutish=5.0):
        self.xato_limit = xato_limit
        self.kutish = kutish
        self.holat = "CLOSED"        # CLOSED, OPEN yoki HALF_OPEN
        self.xatolar = 0
        self.ochilgan = 0.0

    def call(self, fn, t):
        if self.holat == "OPEN":
            if t - self.ochilgan < self.kutish:
                raise OchiqZanjir("zanjir ochiq")
            self.holat = "HALF_OPEN"
        try:
            natija = fn()
        except Exception:
            self.xatolar += 1
            if self.holat == "HALF_OPEN" or self.xatolar >= self.xato_limit:
                self.holat = "OPEN"
                self.ochilgan = t
            raise
        self.holat = "CLOSED"
        self.xatolar = 0
        return natija
