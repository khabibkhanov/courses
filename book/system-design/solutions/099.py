import bisect, hashlib

def h(s):
    return int(hashlib.md5(s.encode()).hexdigest(), 16)

class Halqa:
    def __init__(self, tugunlar, vnode=100):
        self.tugunlar = list(tugunlar)
        self.nuqtalar = sorted((h(f"{t}#{i}"), t) for t in self.tugunlar for i in range(vnode))
        self.hashlar = [p for p, _ in self.nuqtalar]

    def royxat(self, kalit, n=3):
        kerak = min(n, len(self.tugunlar))
        natija = []
        i = bisect.bisect_left(self.hashlar, h(kalit))
        while len(natija) < kerak:
            tugun = self.nuqtalar[i % len(self.nuqtalar)][1]
            if tugun not in natija:
                natija.append(tugun)
            i += 1
        return natija
