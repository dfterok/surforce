[中文](./README.md) | [English](.)

# Surforce — Colloidal Surface Properties & Particle Interaction Force Calculator

**胶体表面性质与相互作用力计算系统**

A browser-based DLVO theory calculator and surface complexation modeling tool built with Vue 3 + TypeScript. Runs entirely in the frontend — no backend required.

---

## Features

### Core DLVO Calculation Engine

Based on the classical DLVO (Derjaguin-Landau-Verwey-Overbeek) theory, the engine computes:

| Quantity | Symbol | Formula | Unit |
|----------|--------|---------|------|
| Debye parameter | κ | √(2F²Z²c / εRT) | 1/m |
| Surface potential | ψ₀ | CEC charge-balance equation (Newton-Raphson solver) | V |
| Midplane potential | ψ_mid | Poisson-Boltzmann numerical solution | V |
| Potential at x | ψ(x) | Gouy-Chapman analytical solution | V |
| Surface charge density | σ₀ | Grahame equation | C/m² |
| Electric field | E | Poisson equation derivative | V/m |
| EDL repulsive force | P_EDL | Osmotic pressure method | Pa |
| van der Waals force | P_vdW | Hamaker uniform medium approximation | Pa |
| Hydration force | P_hy | Exponential short-range repulsion | Pa |
| DLVO total force | P_DLVO | P_EDL + P_vdW | Pa |
| Net force | P_net | P_EDL + P_vdW + P_hy | Pa |

### Three Electrolyte Types

Named by **cation:anion stoichiometric ratio**:

- **1:1** — Symmetric (e.g., NaCl, KCl): one monovalent cation + one monovalent anion
- **1:2** — Asymmetric (e.g., CaCl₂, MgCl₂): one divalent cation + two monovalent anions
- **2:1** — Asymmetric (e.g., Na₂SO₄, K₂CO₃): two monovalent cations + one divalent anion

Each type uses a distinct Poisson-Boltzmann analytical solution.

### Four Cations (with Specificity Coefficient γ)

| Ion | γ | Source |
|-----|---|--------|
| Li⁺ | 1.000 | — |
| Na⁺ | 1.110 | Pashley (1981) |
| K⁺ | 1.699 | Pashley (1981) |
| Cs⁺ | 2.506 | Pashley (1981) |

γ reflects ion hydration and polarizability effects. Higher γ → higher effective valence → stronger EDL repulsion.

### Interactive Force–Distance Curves

- 6 curve types can be overlaid: EDL, van der Waals, hydration, DLVO, net force, electric field
- Multi-concentration overlay (e.g., simultaneously display c = 10⁻⁴, 10⁻³, 10⁻², 10⁻¹ mol/L)
- Linear / logarithmic axis switching
- Plotly.js interactive charts: zoom, pan, hover tooltips, PNG export

### Batch Calculation & Data Export

- Cartesian product batch calculation over multiple concentrations × distances
- 14-column result table (concentration, distance, κ, Debye length, ψ₀, ψ_mid, ψ(x), σ₀, E, force components)
- One-click export to XLSX or CSV

---

## SCM Module

### Surface Complexation Modeling (SCM)

Three classical surface complexation models based on 2-pK protonation/deprotonation reactions:

```
≡SOH₂⁺ ⇌ ≡SOH + H⁺    Kₐ₁ = 10^(-pKₐ₁)
≡SOH  ⇌ ≡SO⁻ + H⁺      Kₐ₂ = 10^(-pKₐ₂)
```

| Model | Full Name | Description |
|-------|-----------|-------------|
| **DLM** | Diffuse Layer Model | Simplest model; surface charge balances directly with the diffuse layer |
| **CCM** | Constant Capacitance Model | Introduces inner-layer capacitance C₁ |
| **TLM** | Triple Layer Model | Introduces inner C₁ + outer C₂ capacitances + cation/anion adsorption at β-plane |

#### Analysis Modes

- **Surface Protonation**: Speciation diagram (≡SOH₂⁺/≡SOH/≡SO⁻ fractions vs pH) + charge-pH curves + surface potential-pH curves
- **Competitive Adsorption**: Multi-ion competition for surface sites, outputs adsorption edges (% adsorbed vs pH)
  - Per-ion settings: name, charge, initial concentration (mol/L), surface complexation constant log K
  - Automatic mass-balance calculation
  - Adsorption edge chart (multiple ions overlaid for comparison)

#### SCM Parameters

| Parameter | Symbol | Unit | Default | Applicable Models |
|-----------|--------|------|---------|-------------------|
| Surface site density | Ns | μmol/m² | 10 | All |
| pKa₁ | pKa₁ | — | 4.0 | All |
| pKa₂ | pKa₂ | — | 8.0 | All |
| Inner capacitance | C₁ | F/m² | 1.0 | CCM, TLM |
| Outer capacitance | C₂ | F/m² | 0.2 | TLM |
| Cation binding constant | log K₊ | — | -1.0 | TLM |
| Anion binding constant | log K₋ | — | -5.0 | TLM |
| Solid concentration | Cs | g/L | 10 | Competitive adsorption |

### SCM Parameter Fitting

Reverse-fit SCM model parameters from experimental data:

- **Data types**: Adsorption edge (pH vs % adsorbed), Surface charge (pH vs σ_total)
- **Data import**: Manual row-by-row input, CSV file, Excel (.xlsx) file
- **Optimization**: Nelder-Mead (downhill simplex) with bounded parameters and multiple random restarts
- **Fittable parameters**: pKa₁, pKa₂, Ns, C₁, C₂, log K₊, log K₋, per-ion log K_M
- **Output**: Best-fit parameters, R², RMSE, experimental vs. fitted model comparison chart

---

## Input Parameters

### Physical Constants

| Parameter | Symbol | Unit | Default | Description |
|-----------|--------|------|---------|-------------|
| Gas constant | R | J/(K·mol) | 8.314 | Ideal gas constant linking temperature to energy. Rarely needs modification. |
| Temperature | T | K | 298 | Absolute temperature (25°C = 298 K). Affects Debye length, surface potential, and all forces. Typical range: 273–373 K. |
| Faraday constant | F | C/mol | 96485 | Charge per mole of electrons, linking electric potential to chemical potential. Rarely needs modification. |

### Clay Mineral Parameters

| Parameter | Symbol | Unit | Default | Description |
|-----------|--------|------|---------|-------------|
| Cation exchange capacity | CEC | cmol/kg | 16 | Exchangeable cations per unit mass of clay. Determines surface charge density and thus ψ₀. Typical ranges: montmorillonite 80–120, kaolinite 3–15, illite 10–40. **Equation mode only.** |
| Specific surface area | S | m²/g | 48 | Total surface area per unit mass. Combined with CEC, determines σ₀ = CEC·κ/(S·Z)×10⁻⁸. Typical ranges: montmorillonite 600–800, kaolinite 10–30, illite 60–100. **Equation mode only.** |

### Solution Parameters

| Parameter | Symbol | Unit | Default | Description |
|-----------|--------|------|---------|-------------|
| Permittivity | ε | F/m | 7.08×10⁻¹⁰ | Absolute permittivity ε₀εᵣ of the solvent. Water: ε₀ = 8.854×10⁻¹² F/m, εᵣ ≈ 80 (25°C), so ε ≈ 7.08×10⁻¹⁰ F/m. Decreases with temperature. |
| Hamaker constant | A | J | 5×10⁻²⁰ | van der Waals interaction strength between materials. Typical: silicates 10⁻²⁰ ~ 10⁻¹⁹ J; organics lower. |
| Electrolyte concentration | c | mol/L | 1×10⁻⁴ | Molar concentration of electrolyte in solution. Higher c → shorter Debye length → compressed double layer. Common range: 10⁻⁶ ~ 1 mol/L. |

### Distance

| Parameter | Symbol | Unit | Default | Description |
|-----------|--------|------|---------|-------------|
| Plate separation | d | nm | 1 | Distance between two parallel plates. The abscissa for force curves. d = 0 causes vdW singularity; use d ≥ 0.2 nm. |

### Ion & Electrolyte Selection

| Parameter | Options | Description |
|-----------|---------|-------------|
| Ion type | Li⁺ / Na⁺ / K⁺ / Cs⁺ | Specificity coefficient γ (Pashley, 1981). Li⁺ smallest (1.0), Cs⁺ largest (2.506). Higher γ → stronger repulsion. |
| Electrolyte type | 1:1 / 1:2 / 2:1 | Cation-to-anion stoichiometric ratio. 1:1 = NaCl-type; 1:2 = CaCl₂-type (divalent cation); 2:1 = Na₂SO₄-type (divalent anion). Each uses different PB equation solutions. |

### Calculation Modes

| Mode | Description |
|------|-------------|
| **Equation** | Automatically solves for ψ₀ from CEC, S, and κ via the charge-balance equation. Physically self-consistent; ψ₀ adjusts with concentration and ion type. **Recommended.** |
| **Manual ψ₀** | User specifies ψ₀ (V) directly. Useful when surface potential is known from experiment. Note: ψ₀ is typically negative (negatively charged surfaces); positive values may cause convergence issues. |

---

## Calculation Formulas

### 1. Debye Parameter κ

```
κ = √(2F²Z²c / (εRT))
```

- Input: c in mol/m³ (engine converts from mol/L ×1000), ε in F/m
- Output: m⁻¹
- Debye length κ⁻¹ = 1/κ × 10⁹ (nm)
- Verification: 25°C water, 1:1 electrolyte, κ⁻¹ ≈ 0.304/√c(mol/L) nm

### 2. Surface Potential ψ₀

Solved from charge-balance σ₀ = CEC·κ/(S·Z)×10⁻⁸, combined with Gouy-Chapman theory:

- **1:1 (NaCl-type)**: ψ₀ = -(2RT/ZF)·ln((1-a)/(1+a))
- **1:2 (CaCl₂-type)**: ψ₀ = -(RT/F)·ln((e²ᵍ+1)²/(e⁴ᵍ-4e²ᵍ+1))
- **2:1 (Na₂SO₄-type)**: ψ₀ = -(RT/ZF)·ln((b²+4b+1)/(b²-2b+1))

Solver: Brent's method (robust), convergence tolerance 10⁻¹⁰.

### 3. Midplane Potential ψ_mid

Numerical solution of the Poisson-Boltzmann equation for the potential at the midpoint between two plates.

### 4. Potential at Distance x: ψ(x)

- **1:1**: ψ(x) = (4RT/ZF)·artanh[tanh(ZFψ₀/4RT)·e⁻ᵏˣ]
- **1:2 (CaCl₂-type)**: ψ(x) = (RT/F)·ln(3/2·tanh²(κx/2+i) - 1/2)
- **2:1 (Na₂SO₄-type)**: ψ(x) = -(RT/F)·ln(1 + 6ie^{κx}/(ie^{κx}-1)²)

### 5. Surface Charge Density σ₀

Grahame equation (SI):

```
σ = √(2εRT[c₁(e^{-Z₁Fψ₀/RT} - 1) + c₂(e^{-Z₂Fψ₀/RT} - 1)])
```

where c₁, Z₁ and c₂, Z₂ are concentrations (mol/m³) and valences of cation and anion.

### 6. Electric Field E

```
E = -√(2RT/ε · c_SI · (e^{-ZFψ(x)/RT} - 1))
```

### 7. Force Calculations

| Force Component | Formula | Description |
|----------------|---------|-------------|
| EDL repulsion | P_EDL = 2RTc_SI[cosh(ZFψ_mid/RT) - 1] | Osmotic repulsion from double-layer overlap |
| van der Waals | P_vdW = -A/(6πd³) | Attractive force via Hamaker approximation. → -∞ as d → 0 |
| Hydration | P_hy = 3.374×10⁹·exp(-5.76·d_nm) | Short-range exponential repulsion. Contact pressure 3.374 GPa, decay length ~0.174 nm |
| DLVO total | P_DLVO = P_EDL + P_vdW | Classical two-force superposition |
| Net force | P_net = P_EDL + P_vdW + P_hy | Three-force superposition including hydration |

All forces output in Pa.

---

## Unit System

All calculations use **SI units** internally:

| Parameter | UI Input | Engine Internal | Conversion |
|-----------|----------|-----------------|------------|
| Concentration c | mol/L | mol/m³ | ×1000 |
| Distance d | nm | m | ×10⁻⁹ |
| Permittivity ε | F/m | F/m | none |
| Hamaker constant A | J | J | none |
| Force P | Pa | Pa | none |

Debye length reference: 25°C water, 1:1 electrolyte, κ⁻¹ ≈ 0.304/√c(mol/L) nm.

---

## Notes

1. **d = 0 singularity**: vdW force → -∞ at d = 0. Use d ≥ 0.2 nm.
2. **High concentration limit**: PB mean-field approximation may break down for c > 1 mol/L.
3. **Positive ψ₀**: Manual mode with positive ψ₀ may cause convergence issues in midplane potential calculation. Clay surfaces are typically negative.
4. **Very low concentration**: c < 10⁻⁶ mol/L gives Debye lengths on the μm scale; numerically stable.
5. **Ion specificity**: γ values from Pashley (1981) mica measurements; applicability to other minerals should be verified.
6. **1:2 vs 2:1**: 1:2 = 1 cation + 2 anions (e.g., CaCl₂); 2:1 = 2 cations + 1 anion (e.g., Na₂SO₄).
7. **Hydration force**: Parameters (P₀ = 3.374 GPa, λ = 0.174 nm) are empirical, applicable to silicate surfaces.

---

## Technical Architecture

```
surforce/
├── src/
│   ├── engine/                  # Physics engine (pure TypeScript, no framework deps)
│   │   ├── types.ts             # Type definitions (enums, interfaces)
│   │   ├── constants.ts         # Physical constants & defaults
│   │   ├── math-utils.ts        # Newton-Raphson / Brent numerical solvers
│   │   ├── nelder-mead.ts       # Nelder-Mead optimizer (parameter fitting)
│   │   ├── kappa.ts             # Debye parameter
│   │   ├── surface-potential.ts # Surface potential (3 electrolyte branches)
│   │   ├── ph-surface-potential.ts  # 2-pK surface complexation model
│   │   ├── ccm-surface-potential.ts # CCM model
│   │   ├── tlm-surface-potential.ts # TLM model (nested Newton + Brent)
│   │   ├── charge-density.ts    # Grahame equation
│   │   ├── scm-sweep.ts         # SCM pH sweep (TLM warm-start continuation)
│   │   ├── competitive-adsorption.ts  # Multi-ion competitive adsorption engine
│   │   ├── scm-fitting.ts       # SCM parameter fitting (cost fn + runFitting)
│   │   ├── mid-potential.ts     # Midplane potential
│   │   ├── x-potential.ts       # Potential at distance x
│   │   ├── electric-field.ts    # Electric field
│   │   ├── pipeline.ts          # Single-point calculation orchestrator
│   │   ├── sweep.ts             # Distance sweep (curve generation)
│   │   ├── batch.ts             # Batch calculation
│   │   └── forces/              # 5 force components
│   │       ├── edl.ts, vdw.ts, hydration.ts, dlvo.ts, net.ts
│   ├── stores/                  # Pinia state management
│   │   ├── parameters.ts        # DLVO parameters
│   │   ├── ph.ts                # SCM analysis parameters + results
│   │   └── fitting.ts           # Fitting parameters + experimental data
│   ├── components/              # UI components
│   │   ├── ph/                  # SCM analysis components
│   │   ├── fitting/             # Parameter fitting components
│   │   └── input/               # Shared input components
│   ├── composables/             # Vue composables
│   ├── i18n/                    # Internationalization (Chinese / English)
│   └── views/                   # Page views
│       ├── CalculatorView.vue   # DLVO Calculator
│       ├── ScmView.vue          # SCM Simulation
│       └── ScmFittingView.vue   # SCM Fitting
└── tests/
    └── validation/
        └── parity.test.ts       # SI unit system verification tests
```

### Tech Stack

| Category | Technology | Purpose |
|----------|-----------|---------|
| Framework | Vue 3 + TypeScript | Composition API |
| Build | Vite | Dev server + production build |
| State | Pinia | Reactive stores |
| Styling | Tailwind CSS 4 | Atomic CSS |
| i18n | vue-i18n | Chinese / English |
| Charts | Plotly.js | Interactive scientific charts |
| Export | SheetJS + file-saver | XLSX/CSV export |
| Formulas | KaTeX | LaTeX formula rendering |
| Testing | Vitest | Unit tests |

---

## Quick Start

```bash
git clone https://github.com/dfterok/surforce.git
cd surforce
npm install
npm run dev     # Development server
npm test        # Run tests
npm run build   # Production build
```

---

## References

### DLVO Theory & Colloidal Forces

1. Derjaguin, B.V., Landau, L. (1941). *Acta Physicochim. URSS*, 14, 633–662.
2. Verwey, E.J.W., Overbeek, J.T.G. (1948). *Theory of the Stability of Lyophobic Colloids.* Elsevier.
3. van Olphen, H. (1963). *An Introduction to Clay Colloid Chemistry.* Interscience.
4. Sridharan, A., Jayadeva, M.S. (1982). *Geotechnique*, 32(2), 133–144.
5. Anandarajah, A., Chen, J. (1997). *Soils and Foundations*, 37(2), 27–37.
6. Israelachvili, J.N. (2011). *Intermolecular and Surface Forces* (3rd ed.). Academic Press.
7. Hamaker, H.C. (1937). *Physica*, 4(10), 1058–1072.
8. Grahame, D.C. (1947). *Chemical Reviews*, 41(3), 441–501.
9. Gregory, J. (1981). *J. Colloid Interface Sci.*, 83(1), 138–145.
10. Pashley, R.M. (1981). *J. Colloid Interface Sci.*, 83(2), 531–546.

### Surface Complexation Modeling (SCM)

11. Stumm, W., Huang, C.P., Jenkins, S.R. (1970). Specific chemical interaction affecting the stability of dispersed systems. *Croat. Chem. Acta*, 42, 223–245.
12. Stumm, W., Morgan, J.J. (1996). *Aquatic Chemistry: Chemical Equilibria and Rates in Natural Waters* (3rd ed.). Wiley. — Theoretical foundation of the 2-pK protonation model.
13. Davis, J.A., Leckie, J.O. (1978). Surface ionization and complexation at the oxide/water interface. *J. Colloid Interface Sci.*, 63(3), 480–499. — Classic Diffuse Layer Model (DLM) paper.
14. Stumm, W., Kummert, R., Sigg, L. (1980). A ligand exchange model for the adsorption of inorganic and organic ligands at hydrous oxide interfaces. *Croat. Chem. Acta*, 53, 291–306.
15. Hayes, K.F., Leckie, J.O. (1987). Modeling ionic strength effects on cation adsorption at hydrous oxide/solution interfaces. *J. Colloid Interface Sci.*, 115(2), 564–572. — Core Triple Layer Model (TLM) paper.
16. Dzombak, D.A., Morel, F.M.M. (1990). *Surface Complexation Modeling: Hydrous Ferric Oxide.* Wiley. — Systematic DLM monograph with comprehensive surface complexation constant database.
17. Goldberg, S., Criscenti, L.J., Turner, D.R., Davis, J.A., Cantrell, K.J. (2007). Adsorption–desorption processes in subsurface reactive transport modeling. *Vadose Zone J.*, 6(3), 407–435. — SCM model review and comparison.
18. Sahai, N., Sverjensky, D.A. (1997). Evaluation of internally consistent parameters for the triple-layer model by the systematic analysis of oxide surface titration data. *Geochim. Cosmochim. Acta*, 61(14), 2801–2826. — Systematic calibration of TLM parameters (C₁, C₂).
19. Hiemstra, T., Van Riemsdijk, W.H. (1996). A surface structural approach to ion adsorption: The charge distribution (CD) model. *J. Colloid Interface Sci.*, 179(2), 488–508. — Charge distribution model, an important development in SCM.
20. Lützenkirchen, J. (2002). A consistent non-electrostatic approach to modelling surface complexation at the mineral/water interface. *Environ. Sci. Technol.*, 36(5), 1020–1028.

---

## License

MIT
