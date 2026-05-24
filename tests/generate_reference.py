#!/usr/bin/env python3
"""Standalone reference value generator — no PyQt5 dependency."""
import numpy as np
from numpy import sqrt, asin, exp, pi, cosh, log, tanh, atanh
from scipy.optimize import fsolve
import json

def kappa(F, Z, c, epsilon, R, T):
    return sqrt(8 * pi * F * F * Z * Z * c / epsilon / R / T)

def surf_potential(CEC, S, Z, R, T, F, elect, k, c):
    if elect == 11:
        mean = CEC * k / S / Z * 1e-7
        a = fsolve(lambda x: 1 + 4 / (1 + x) - 4 / (1 + x * exp(-1)) - mean / c, -0.9999)[0]
        psi0 = -2 * R * T / Z / F * log((1 - a) / (1 + a))
    elif elect == 12:
        mean = CEC * k / S / Z * 1e-7
        b = fsolve(lambda x: 1 + 6 / (x - 1) - 6 / (x * exp(1) - 1) - mean / c, 1.0001)[0]
        psi0 = -1 * R * T / Z / F * log((b * b + 4 * b + 1) / (b * b - 2 * b + 1))
    else:
        mean = CEC * k / S / Z * 1e-7
        a1 = 2 + sqrt(3); a2 = 2 - sqrt(3); a3 = 3 * (2 + sqrt(3)); a4 = 3 * (2 - sqrt(3))
        g = fsolve(lambda x: 1 - a3 / (exp(2 * x + 1) - a1) + a3 / (exp(2 * x) - a1) - a4 / (exp(2 * x + 1) - a2) + a4 / (exp(2 * x) - a2) - mean / c, 0.6585)[0]
        e2g = exp(2 * g)
        psi0 = -R * T / F * log((e2g + 1) ** 2 / (e2g ** 2 - 4 * e2g + 1))
    return float(psi0)

def mid_potential(Z, F, R, T, k, psi0, d):
    ZFR = Z * F / R / T
    psimid = fsolve(lambda x: (pi / 2 * (1 + 0.25 * exp(2 * ZFR * x) + 1.3 * 1.3 / 2.4 / 2.4 * exp(4 * ZFR * x))) - asin(np.clip(exp(ZFR * (psi0 - x) / 2), -1, 1)) - (0.25 * d * k * exp(-1 * ZFR * x / 2)), psi0)[0]
    if psimid >= 0: psimid = -0.00001
    return float(psimid)

def x_potential(Z, F, R, T, epsilon, k, elect, psi0, c, d):
    if elect == 11:
        i = tanh(Z * F * psi0 / 4 / R / T)
        kk = sqrt(8 * pi * F * F * Z * Z * c / epsilon / R / T)
        psix = 4 * R * T / Z / F * atanh(i * exp(-1 * kk * d))
    elif elect == 12:
        i = (sqrt(1 + 2 * exp(-1 * F * psi0 / R / T)) + sqrt(3)) / (sqrt(1 + 2 * exp(-1 * F * psi0 / R / T)) - sqrt(3))
        kk = sqrt(8 * pi * F * F * c / epsilon / R / T)
        iekd = i * exp(kk * d)
        psix = -1 * R * T / F * log(1 + 6 * iekd / (iekd - 1) ** 2)
    else:
        i = atanh(sqrt(1.0 / 3 * (1 + 2 * exp(F * psi0 / R / T))))
        kk = sqrt(24 * pi * F * F * c / epsilon / R / T)
        psix = R * T / F * log(1.5 * tanh(0.5 * kk * d + i) ** 2 - 0.5)
    return float(psix)

def charge_density(R, T, F, Z, elect, psi0, c, epsilon):
    if elect == 11: c1=c; c2=c; Z1=Z; Z2=-1*Z
    elif elect == 12: c1=2*c; c2=c; Z1=Z; Z2=-2*Z
    else: c1=c; c2=2*c; Z1=2*Z; Z2=-1*Z
    sigma = sqrt(2 * epsilon * R * T / 4 / pi * (c1*(exp(-1*Z1*F*psi0/R/T)-1)+c2*(exp(-1*Z2*F*psi0/R/T)-1)))
    return float(sigma * 100)

def electric_field(R, T, epsilon, Z, F, psix, c):
    return float(-1 * sqrt(8 * pi * R * T / (epsilon * 10) * (c * 1000 * (exp(-1 * Z * F * psix / R / T) - 1))))

def force_edl(R, T, c, Z, F, psimid):
    return float(2 * R * T * c * (cosh(Z * F * psimid / R / T) - 1) / 100)

def force_vdW(A, d):
    return float(-1 * A / 6 / pi / (d / 10) ** 3 / 100000)

def force_hy(d):
    return float(3.33 * exp(-5.76 * d / 10 * 1e9) * 1e4)

def force_dlvo(edl, vdw): return edl + vdw
def force_net(edl, vdw, hy): return edl + vdw + hy

def run_case(name, R, T, F, CEC, S, epsilon, A, c, d, Z, elect, calcMode, psi0_manual=None):
    k = kappa(F, Z, c, epsilon, R, T)
    if calcMode == "equation":
        psi0 = surf_potential(CEC, S, Z, R, T, F, elect, k, c)
    else:
        psi0 = psi0_manual
    psimid = mid_potential(Z, F, R, T, k, psi0, d)
    psix = x_potential(Z, F, R, T, epsilon, k, elect, psi0, c, d)
    E = electric_field(R, T, epsilon, Z, F, psix, c)
    sigma = charge_density(R, T, F, Z, elect, psi0, c, epsilon)
    pedl = force_edl(R, T, c, Z, F, psimid)
    pvdW = force_vdW(A, d)
    phy = force_hy(d)
    pdlvo = force_dlvo(pedl, pvdW)
    pnet = force_net(pedl, pvdW, phy)
    return {
        "name": name,
        "params": {"R":R,"T":T,"F":F,"CEC":CEC,"S":S,"epsilon":epsilon,"A":A,"c":c,"d":d,"Z":Z,"elect":elect,"calcMode":calcMode,"psi0_manual":psi0_manual},
        "expected": {"kappa":k,"psi0":psi0,"psimid":psimid,"psix":psix,"sigma":sigma,"E":E,"pedl":pedl,"pvdW":pvdW,"phy":phy,"pdlvo":pdlvo,"pnet":pnet}
    }

R=8.314; T=298; F=96485; CEC=16; S=48; epsilon=8.9e-10; A=5e-20
cases = [
    run_case("1:1 Na equation c=1e-4 d=1nm", R,T,F,CEC,S,epsilon,A, 1e-4, 1e-8, 1.11, 11, "equation"),
    run_case("1:2 manual psi0=-0.3 c=1e-2 d=2nm", R,T,F,CEC,S,epsilon,A, 1e-2, 2e-8, 1, 12, "manual", -0.3),
    run_case("2:1 K equation c=1e-1 d=5nm", R,T,F,CEC,S,epsilon,A, 1e-1, 5e-8, 1.699, 21, "equation"),
    run_case("1:1 Na low concentration c=1e-6", R,T,F,CEC,S,epsilon,A, 1e-6, 1e-8, 1.11, 11, "equation"),
    run_case("1:1 Na short distance d=0.2nm", R,T,F,CEC,S,epsilon,A, 1e-3, 0.2e-8, 1.11, 11, "equation"),
]
print(json.dumps(cases, indent=2))
