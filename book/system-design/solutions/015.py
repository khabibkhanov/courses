def max_keys(page, key, ptr):
    # n * key + (n + 1) * ptr <= page
    return (page - ptr) // (key + ptr)

def levels(rows, fanout):
    n, capacity = 1, fanout
    while capacity < rows:
        n += 1
        capacity *= fanout
    return n
