import math

def hpa_pod(joriy_pod, joriy, maqsad, tolerance=0.1, min_pod=1, max_pod=100):
    nisbat = joriy / maqsad
    kerak = joriy_pod if abs(nisbat - 1) <= tolerance else math.ceil(joriy_pod * nisbat)
    return max(min_pod, min(max_pod, kerak))

def maqsad_bandlik(osish, reaksiya_daq, xavfsiz=0.9):
    # maqsad * (1 + osish * reaksiya) <= xavfsiz
    return xavfsiz / (1 + osish * reaksiya_daq)
