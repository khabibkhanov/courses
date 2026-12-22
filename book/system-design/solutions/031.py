import bisect
import hashlib

def hash_of(s):
    return int(hashlib.md5(s.encode()).hexdigest(), 16) % 2**32

def build_ring(nodes, vnodes=50):
    return sorted((hash_of(f"{n}#{i}"), n) for n in nodes for i in range(vnodes))

def lookup_hash(ring, h):
    i = bisect.bisect_left(ring, (h, ""))
    return ring[i % len(ring)][1]

def lookup(ring, key):
    return lookup_hash(ring, hash_of(key))
