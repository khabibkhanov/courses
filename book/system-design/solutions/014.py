import hashlib

class Bloom:
    def __init__(self, m, k):
        self.m, self.k = m, k
        self.bits = [False] * m

    def positions(self, item):
        for i in range(self.k):
            h = hashlib.md5(f"{i}:{item}".encode()).hexdigest()
            yield int(h, 16) % self.m

    def add(self, item):
        for p in self.positions(item):
            self.bits[p] = True

    def might_contain(self, item):
        return all(self.bits[p] for p in self.positions(item))
