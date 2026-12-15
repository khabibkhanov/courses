def quorums_overlap(n, w, r):
    return w + r > n

def read_latest(replies, r):
    if len(replies) < r:
        return None
    return max(replies, key=lambda reply: reply[0])[1]
