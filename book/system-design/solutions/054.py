def backoff_delay(attempt, base, cap, rng):
    return rng.random() * min(cap, base * 2**attempt)

def retry(fn, max_attempts, base, cap, sleep, rng):
    for attempt in range(max_attempts):
        try:
            return fn()
        except Exception:
            if attempt == max_attempts - 1:
                raise
            sleep(backoff_delay(attempt, base, cap, rng))
