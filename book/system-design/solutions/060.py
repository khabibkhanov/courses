def sliding_counter(times, limit=50, oyna=60):
    counts = {}  # oyna raqami -> qabul qilingan so'rovlar
    result = []
    for t in times:
        joriy = t // oyna
        oldingi = counts.get(joriy - 1, 0)
        otgan_qism = (t % oyna) / oyna
        taxmin = oldingi * (1 - otgan_qism) + counts.get(joriy, 0)
        if taxmin < limit:
            counts[joriy] = counts.get(joriy, 0) + 1
            result.append(True)
        else:
            result.append(False)
    return result
