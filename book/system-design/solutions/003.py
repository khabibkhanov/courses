import math

def percentile(data, q):
    s = sorted(data)  # kirish ro'yxati o'zgarmaydi
    rank = max(1, math.ceil(q / 100 * len(s)))
    return s[rank - 1]
