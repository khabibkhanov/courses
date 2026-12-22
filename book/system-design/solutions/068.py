import random

def retry(fn, max_urinish=5, base=100, cap=10_000, sleep=lambda ms: None, rng=random.random):
    for n in range(max_urinish):
        try:
            return fn()
        except Exception:
            if n == max_urinish - 1:
                raise
            sleep(rng() * min(cap, base * 2**n))
