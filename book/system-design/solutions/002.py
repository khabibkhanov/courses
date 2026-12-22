def daily_storage_tb(cameras, bitrate_mbps, hours):
    bytes_per_s = bitrate_mbps * 125_000
    return cameras * bytes_per_s * hours * 3600 / 10**12
