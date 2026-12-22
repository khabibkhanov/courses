class Generator:
    def __init__(self, koordinator, blok=10_000):
        self.koordinator = koordinator    # blok_ol(n) -> blok boshi (n ta qiymat band qilinadi)
        self.blok = blok
        self.keyingi = 0
        self.chegara = 0                  # bo'sh blok: birinchi yangi() da olinadi

    def yangi(self):
        if self.keyingi >= self.chegara:
            self.keyingi = self.koordinator.blok_ol(self.blok)
            self.chegara = self.keyingi + self.blok
        qiymat = self.keyingi
        self.keyingi += 1
        return qiymat
