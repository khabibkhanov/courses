EPOCH = 1288834974657            # Twitter epoch'i (ms)

class Snowflake:
    def __init__(self, worker):
        self.worker = worker
        self.last_ms = -1
        self.seq = 0

    def next_id(self, now_ms):
        if now_ms < self.last_ms:
            raise RuntimeError("soat orqaga ketdi")
        if now_ms == self.last_ms:
            self.seq += 1
            if self.seq == 4096:  # ketma-ketlik to'ldi: keyingi millisekundni kutamiz
                now_ms = self.last_ms + 1
                self.seq = 0
        else:
            self.seq = 0
        self.last_ms = now_ms
        return ((now_ms - EPOCH) << 22) | (self.worker << 12) | self.seq
