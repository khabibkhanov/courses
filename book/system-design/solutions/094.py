class Tolov:
    def __init__(self):
        self.saqlangan = {}      # kalit -> (summa, javob)
        self.yechilgan = 0       # provayderdan necha marta pul yechildi

    def tolash(self, kalit, summa):
        if kalit in self.saqlangan:
            eski_summa, javob = self.saqlangan[kalit]
            if eski_summa != summa:
                raise ValueError("kalit boshqa summa bilan qayta ishlatildi")
            return javob
        self.yechilgan += 1
        javob = {"id": self.yechilgan, "summa": summa}
        self.saqlangan[kalit] = (summa, javob)
        return javob
