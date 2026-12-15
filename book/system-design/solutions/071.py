def budget_daqiqa(slo, kun=30):
    return (1 - slo) * kun * 24 * 60

def burn_rate(xato_darajasi, slo):
    return xato_darajasi / (1 - slo)

def page_kerakmi(uzun_xato, qisqa_xato, slo, chegara):
    return burn_rate(uzun_xato, slo) >= chegara and burn_rate(qisqa_xato, slo) >= chegara
