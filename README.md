[中文](.) | [English](./README_EN.md)

# Surforce — 胶体表面性质与相互作用力计算系统

**Colloidal Surface Properties & Particle Interaction Force Calculator**

基于 DLVO 理论的胶体颗粒间作用力计算工具，采用 Vue 3 + TypeScript 构建，纯前端运行，无需后端服务。

---

## 功能概览

### 核心计算引擎

基于经典 DLVO (Derjaguin-Landau-Verwey-Overbeek) 理论，实现以下物理量的计算：

| 物理量 | 符号 | 公式 | 单位 |
|--------|------|------|------|
| Debye 参数 | κ | √(2F²Z²c / εRT) | 1/m |
| 表面势 | ψ₀ | CEC 电荷平衡方程（Newton-Raphson 数值求解） | V |
| 中间面势 | ψ_mid | Poisson-Boltzmann 方程数值解 | V |
| 距离 x 处势 | ψ(x) | Gouy-Chapman 解析解 | V |
| 表面电荷密度 | σ₀ | Grahame 方程 | C/m² |
| 电场强度 | E | Poisson 方程导数 | V/m |
| EDL 排斥力 | P_EDL | 渗透压法 | Pa |
| van der Waals 力 | P_vdW | Hamaker 均匀介质近似 | Pa |
| 水化力 | P_hy | 指数衰减短程排斥 | Pa |
| DLVO 合力 | P_DLVO | P_EDL + P_vdW | Pa |
| 净力 | P_net | P_EDL + P_vdW + P_hy | Pa |

### 三种电解质类型

采用**阳离子:阴离子的数目比**命名：

- **1:1** — 对称电解质（如 NaCl, KCl）：1 个一价阳离子 + 1 个一价阴离子
- **1:2** — 非对称电解质（如 CaCl₂, MgCl₂）：1 个二价阳离子 + 2 个一价阴离子
- **2:1** — 非对称电解质（如 Na₂SO₄, K₂CO₃）：2 个一价阳离子 + 1 个二价阴离子

每种类型对应不同的 Poisson-Boltzmann 方程解析解。

### 四种阳离子（含特异性系数 γ）

| 离子 | γ 值 | 来源 |
|------|------|------|
| Li⁺ | 1.000 | — |
| Na⁺ | 1.110 | Pashley (1981) |
| K⁺ | 1.699 | Pashley (1981) |
| Cs⁺ | 2.506 | Pashley (1981) |

γ 反映离子的水合效应和极化率差异，γ 越大等效价态越高，双电层排斥力越强。

### 交互式力-距离曲线

- 9 种曲线类型可叠加显示：EDL、van der Waals、水化力、疏水力、酸碱力、DLVO、XDLVO、净力、电场
- 支持多电解质浓度叠加对比（勾选开关后输入多个浓度，如 c = 10⁻⁴, 10⁻³, 10⁻², 10⁻¹ mol/L）
- 对数 x 轴切换
- Plotly.js 交互式图表：缩放、平移、hover tooltip、PNG 导出

### 批量计算与数据导出

- 支持多浓度 × 多距离的笛卡尔积批量计算
- 14 列结果表格（浓度、距离、κ、Debye 长度、ψ₀、ψ_mid、ψ(x)、σ₀、E、各力分量）
- 一键导出为 XLSX 或 CSV 文件
- 导出文件包含完整参数摘要（Parameters sheet）和导出时间戳，方便区分不同计算条件
- 文件名自动包含时间戳，避免覆盖

### 稳定性分析

- 自动计算能量垒 V_max、初级最小值 V₁、次级最小值 V₂ 及对应距离
- 临界凝聚浓度 (CCC) 二分搜索计算
- 稳定性比率 W = exp(V_max / k_BT)
- 稳定性状态分类：稳定 / 慢速凝聚 / 快速凝聚 / 无能垒
- 完整能量-距离曲线数据导出（XLSX 含 Summary + Energy Curve 双 sheet）

### 多种几何构型

- 平板-平板 (Plate–Plate)：输出压力 Pa
- 球-平板 (Sphere–Plate)：Derjaguin 近似，输出力 N
- 球-球 (Sphere–Sphere)：Derjaguin 近似，输出力 N

### XDLVO 扩展力

- 疏水力 (Hydrophobic)：常数 K + 衰减波长 λ，指数衰减
- Lewis 酸碱力 (Acid-Base)：支持水接触角或直接输入 K_AB 两种模式

---

## SCM 模块

### 表面络合模型（SCM）

支持三种经典表面络合模型，基于 2-pK 质子化/去质子化反应：

```
≡SOH₂⁺ ⇌ ≡SOH + H⁺    Kₐ₁ = 10^(-pKₐ₁)
≡SOH  ⇌ ≡SO⁻ + H⁺      Kₐ₂ = 10^(-pKₐ₂)
```

| 模型 | 全称 | 特点 |
|------|------|------|
| **DLM** | Diffuse Layer Model | 扩散层模型，最简单，表面电荷直接与扩散层平衡 |
| **CCM** | Constant Capacitance Model | 常电容模型，引入内层电容 C₁ |
| **TLM** | Triple Layer Model | 三层模型，引入内层 C₁ + 外层 C₂ 电容 + 阴/阳离子吸附 |

#### 分析模式

- **表面质子化**：物种分布图（≡SOH₂⁺/≡SOH/≡SO⁻ 分数 vs pH）+ 电荷-pH 曲线 + 表面电位-pH 曲线
- **竞争吸附**：多金属离子竞争表面位点，输出吸附边（% adsorbed vs pH）
  - 每种离子独立设置：名称、电荷、初始浓度(mol/L)、表面络合常数 log K
  - 自动质量平衡计算
  - 吸附边图表（多种离子叠加对比）

#### SCM 参数

| 参数 | 符号 | 单位 | 默认值 | 适用模型 |
|------|------|------|--------|----------|
| 表面位点密度 | Ns | μmol/m² | 10 | 全部 |
| pKa₁ | pKa₁ | — | 4.0 | 全部 |
| pKa₂ | pKa₂ | — | 8.0 | 全部 |
| 内层电容 | C₁ | F/m² | 1.0 | CCM, TLM |
| 外层电容 | C₂ | F/m² | 0.2 | TLM |
| 阳离子结合常数 | log K₊ | — | -1.0 | TLM |
| 阴离子结合常数 | log K₋ | — | -5.0 | TLM |
| 固相浓度 | Cs | g/L | 10 | 竞争吸附 |

### SCM 参数拟合

通过实验数据反向拟合 SCM 模型参数：

- **支持数据类型**：吸附边（pH vs % adsorbed）、表面电荷（pH vs σ_total）
- **数据导入**：手动逐行输入、CSV 文件、Excel (.xlsx) 文件
- **优化算法**：Nelder-Mead（下山单纯形），支持边界约束、多次随机重启
- **可拟合参数**：pKa₁、pKa₂、Ns、C₁、C₂、log K₊、log K₋、各离子 log K_M
- **输出**：最佳拟合参数、R²、RMSE、实验数据 vs 拟合模型对比图

---

## 输入参数详解

### 物理常数

| 参数 | 符号 | 单位 | 默认值 | 说明 |
|------|------|------|--------|------|
| 气体常数 | R | J/(K·mol) | 8.314 | 理想气体常数，将温度与能量关联。通常无需修改。 |
| 温度 | T | K | 298 | 绝对温度（25°C = 298 K）。影响 Debye 长度、表面势及所有力的计算。常见范围：273–373 K。 |
| 法拉第常数 | F | C/mol | 96485 | 1 摩尔电子的电荷量，连接电势与化学势。通常无需修改。 |

### 黏土矿物参数

| 参数 | 符号 | 单位 | 默认值 | 说明 |
|------|------|------|--------|------|
| 阳离子交换容量 | CEC | cmol/kg | 16 | 单位质量黏土可交换的阳离子量。决定表面电荷密度，进而决定表面势 ψ₀。典型范围：蒙脱石 80–120，高岭石 3–15，伊利石 10–40。仅在**方程模式**下使用。 |
| 比表面积 | S | m²/g | 48 | 单位质量颗粒的总表面积。与 CEC 共同决定表面电荷密度 σ₀ = CEC·κ/(S·Z)×10⁻⁸。典型范围：蒙脱石 600–800，高岭石 10–30，伊利石 60–100。仅在**方程模式**下使用。 |

### 溶液参数

| 参数 | 符号 | 单位 | 默认值 | 说明 |
|------|------|------|--------|------|
| 介电常数 | ε | F/m | 7.08×10⁻¹⁰ | 溶剂的绝对介电常数 ε₀εᵣ。水的 ε₀ = 8.854×10⁻¹² F/m，εᵣ ≈ 80（25°C），故 ε ≈ 7.08×10⁻¹⁰ F/m。ε 随温度升高而降低，影响 Debye 长度和电荷密度。 |
| Hamaker 常数 | A | J | 5×10⁻²⁰ | 表征物质间 van der Waals 相互作用强度。典型范围：硅酸盐 10⁻²⁰ ~ 10⁻¹⁹ J；有机物较低。值越大，vdW 吸引力越强。 |
| 电解质浓度 | c | mol/L | 1×10⁻⁴ | 溶液中电解质的摩尔浓度。浓度越高，Debye 长度越短，双电层越压缩。引擎内部自动转换为 mol/m³（×1000）。常见范围：10⁻⁶ ~ 1 mol/L。 |

### 距离参数

| 参数 | 符号 | 单位 | 默认值 | 说明 |
|------|------|------|--------|------|
| 板间距 | d | nm | 1 | 两平行板之间的距离。力的横坐标。引擎内部自动转换为 m（×10⁻⁹）。注意：d = 0 时 vdW 力趋于无穷大，建议取 d ≥ 0.2 nm。 |

### 离子与电解质选择

| 参数 | 选项 | 说明 |
|------|------|------|
| 离子类型 | Li⁺ / Na⁺ / K⁺ / Cs⁺ | 不同阳离子的特异性系数 γ（Pashley, 1981）。γ 反映水合效应，Li⁺ 最小 (1.0)，Cs⁺ 最大 (2.506)。γ 越大等效价态越高，排斥力越强。 |
| 电解质类型 | 1:1 / 1:2 / 2:1 | 阳离子与阴离子的数目比。1:1 = NaCl 型；1:2 = CaCl₂ 型（二价阳离子）；2:1 = Na₂SO₄ 型（二价阴离子）。不同类型对应不同 PB 方程解。 |

### 计算模式

| 模式 | 说明 |
|------|------|
| **方程模式 (Equation)** | 由 CEC、S、κ 通过电荷平衡方程自动求解 ψ₀。物理上自洽，ψ₀ 随浓度和离子类型自动调整。推荐模式。 |
| **手动模式 (Manual)** | 用户直接指定 ψ₀（V）。适用于已知表面势的实验条件。注意：ψ₀ 通常为负值（带负电表面），输入正值时中间面势计算可能不收敛。 |

---

## 计算公式

### 1. Debye 参数 κ

```
κ = √(2F²Z²c / (εRT))
```

- 输入：c 为 mol/m³（引擎内部从 mol/L ×1000 转换），ε 为 F/m
- 输出：m⁻¹
- Debye 长度 κ⁻¹ = 1/κ × 10⁹ (nm)
- 验证：25°C 水中 1:1 电解质，κ⁻¹ ≈ 0.304/√c(mol/L) nm
- 注意：κ 随浓度增大而增大（Debye 长度缩短），离子强度越高屏蔽效应越强

### 2. 表面势 ψ₀

由电荷平衡方程求解 σ₀ = CEC·κ/(S·Z)×10⁻⁸，再结合 Gouy-Chapman 理论得到 ψ₀：

- **1:1 (NaCl 型)**：ψ₀ = -(2RT/ZF)·ln((1-a)/(1+a))
- **1:2 (CaCl₂ 型)**：ψ₀ = -(RT/F)·ln((e²ᵍ+1)²/(e⁴ᵍ-4e²ᵍ+1))
- **2:1 (Na₂SO₄ 型)**：ψ₀ = -(RT/ZF)·ln((b²+4b+1)/(b²-2b+1))

求解器：Newton-Raphson 法 + 二分法兜底，收敛精度 10⁻¹⁰。

### 3. 中间面势 ψ_mid

通过数值求解 Poisson-Boltzmann 方程获得两板中点电势：

```
(π/2)(1 + ¼e²ʸ + 1.69/(5.76)e⁴ʸ) - arcsin(e^{ZF(ψ₀-ψ_mid)/(2RT)}) - ¼κd·e^{-ZFψ_mid/(2RT)} = 0
```

结果钳制为负值（排斥体系）。

### 4. 距离 x 处电势 ψ(x)

- **1:1**：ψ(x) = (4RT/ZF)·artanh[tanh(ZFψ₀/4RT)·e⁻ᵏˣ]
- **1:2 (CaCl₂ 型)**：ψ(x) = (RT/F)·ln(3/2·tanh²(κx/2+i) - 1/2)
- **2:1 (Na₂SO₄ 型)**：ψ(x) = -(RT/F)·ln(1 + 6ie^{κx}/(ie^{κx}-1)²)

### 5. 表面电荷密度 σ₀

Grahame 方程（SI）：

```
σ = √(2εRT[c₁(e^{-Z₁Fψ₀/RT} - 1) + c₂(e^{-Z₂Fψ₀/RT} - 1)])
```

其中 c₁, Z₁ 和 c₂, Z₂ 为阳离子和阴离子的浓度 (mol/m³) 和价态。

### 6. 电场强度 E

```
E = -√(2RT/ε · c_SI · (e^{-ZFψ(x)/RT} - 1))
```

### 7. 力的计算

| 力分量 | 公式 | 说明 |
|--------|------|------|
| EDL 排斥力 | P_EDL = 2RTc_SI[cosh(ZFψ_mid/RT) - 1] | 双电层重叠产生的渗透排斥压。c_SI 为 mol/m³。 |
| van der Waals 力 | P_vdW = -A/(6πd³) | Hamaker 均匀介质近似下的吸引力。A 为 J，d 为 m。d→0 时趋于 -∞。 |
| 水化力 | P_hy = 3.374×10⁹·exp(-5.76·d_nm) | 短程指数衰减排斥。接触压力 3.374 GPa，衰减长度 ~0.174 nm。 |
| DLVO 合力 | P_DLVO = P_EDL + P_vdW | 经典双力叠加 |
| 净力 | P_net = P_EDL + P_vdW + P_hy | 含水化力的三力叠加 |

所有力统一输出单位 Pa。

---

## 单位体系

全部计算采用 **国际单位制 (SI)**：

| 参数 | 界面输入 | 引擎内部 | 转换 |
|------|----------|----------|------|
| 浓度 c | mol/L | mol/m³ | ×1000 |
| 距离 d | nm | m | ×10⁻⁹ |
| 介电常数 ε | F/m | F/m | 无需转换 |
| Hamaker 常数 A | J | J | 无需转换 |
| 力 P | Pa | Pa | 无需转换 |

Debye 长度验证基准：25°C 水中 1:1 电解质，κ⁻¹ ≈ 0.304/√c(mol/L) nm。

---

## 计算注意点

1. **d = 0 问题**：板间距为 0 时 vdW 力除以零得到 -Infinity，水化力为接触压力。建议取 d ≥ 0.2 nm。
2. **高浓度限制**：c > 1 mol/L 时 PB 方程的平均场近似可能不再适用，结果仅供参考。
3. **正 ψ₀**：手动模式下输入正 ψ₀（带正电表面）时，中间面势的二分法区间可能不收敛。通常黏土表面带负电，ψ₀ 应为负值。
4. **极低浓度**：c < 10⁻⁶ mol/L 时 Debye 长度可达微米量级，数值稳定性良好。
5. **离子特异性**：γ 值来自 Pashley (1981) 对云母表面的直接测量，应用于其他矿物时需注意适用性。
6. **1:2 vs 2:1**：1:2 表示 1 个阳离子 + 2 个阴离子（如 CaCl₂），2:1 表示 2 个阳离子 + 1 个阴离子（如 Na₂SO₄）。
7. **水化力**：水化力参数 (P₀ = 3.374 GPa, λ = 0.174 nm) 为经验值，适用于硅酸盐表面。
8. **TLM 电解质结合常数约定**：Surforce 中 `log K₊` 和 `log K₋` 为**直接络合反应**的平衡常数：
   ```
   ≡SO⁻ + M⁺  = ≡SO⁻·M⁺         log K₊（Surforce 输入值）
   ≡SOH₂⁺ + A⁻ = ≡SOH₂⁺·A⁻       log K₋（Surforce 输入值）
   ```
   而文献（如 Sahai & Sverjensky 1997）通常给出的是**包含质子化步骤的整体反应常数**：
   ```
   ≡SOH + M⁺    = ≡SO⁻·M⁺ + H⁺     log K_M（文献值）
   ≡SOH + H⁺ + A⁻ = ≡SOH₂⁺·A⁻       log K_A（文献值）
   ```
   代入 Surforce 前需做转换：
   ```
   log K₊ = log K_M + pKa₂     （K₊ = K_M / Kₐ₂）
   log K₋ = log K_A − pKa₁     （K₋ = K_A × Kₐ₁）
   ```
   示例（Goethite，Sahai & Sverjensky 1997）：
   log K_M = −8.50, pKa₂ = 10.48 → log K₊ = 1.98
   log K_A = 5.98,  pKa₁ = 6.28  → log K₋ = −0.30
9. **SCM 默认参数已更新**：当前默认值对应通用矿物 TLM 基准配置（Ns=100, pKa₁=5, pKa₂=9, log K₊=−2, log K₋=−5, C₁=1, C₂=0.2）。如需模拟特定矿物，请参照文献替换参数。

---

## 技术架构

```
surforce/
├── src/
│   ├── engine/                  # 物理计算引擎（纯 TypeScript，无框架依赖）
│   │   ├── types.ts             # 类型定义（枚举、接口）
│   │   ├── constants.ts         # 物理常数 & 默认参数
│   │   ├── math-utils.ts        # Newton-Raphson / Brent 数值求解器
│   │   ├── nelder-mead.ts       # Nelder-Mead 优化器（参数拟合）
│   │   ├── kappa.ts             # Debye 参数
│   │   ├── surface-potential.ts # 表面势（3 种电解质分支）
│   │   ├── ph-surface-potential.ts  # 2-pK 表面络合模型
│   │   ├── ccm-surface-potential.ts # CCM 模型
│   │   ├── tlm-surface-potential.ts # TLM 三层模型（嵌套 Newton + Brent）
│   │   ├── charge-density.ts    # Grahame 方程
│   │   ├── scm-sweep.ts         # SCM pH 扫描（含 TLM warm-start 延续）
│   │   ├── competitive-adsorption.ts  # 多离子竞争吸附引擎
│   │   ├── scm-fitting.ts       # SCM 参数拟合（cost function + runFitting）
│   │   ├── mid-potential.ts     # 中间面势
│   │   ├── x-potential.ts       # 距离 x 处势
│   │   ├── electric-field.ts    # 电场强度
│   │   ├── pipeline.ts          # 单点计算编排
│   │   ├── sweep.ts             # 距离扫描（曲线生成）
│   │   ├── batch.ts             # 批量计算
│   │   └── forces/              # 5 个力分量
│   │       ├── edl.ts, vdw.ts, hydration.ts, dlvo.ts, net.ts
│   ├── stores/                  # Pinia 状态管理
│   │   ├── parameters.ts        # DLVO 参数
│   │   ├── ph.ts                # SCM 分析参数 + 结果
│   │   └── fitting.ts           # 拟合参数 + 实验数据
│   ├── components/              # UI 组件
│   │   ├── ph/                  # SCM 分析组件
│   │   ├── fitting/             # 参数拟合组件
│   │   └── input/               # 通用输入组件
│   ├── composables/             # Vue 组合式函数
│   ├── i18n/                    # 国际化（中文 / 英文）
│   └── views/                   # 页面视图
│       ├── CalculatorView.vue   # DLVO 计算
│       ├── ScmView.vue          # SCM 模拟
│       └── ScmFittingView.vue   # SCM 拟合
└── tests/
    └── validation/
        └── parity.test.ts       # SI 单位系统验证测试
```

### 技术栈

| 类别 | 技术 | 用途 |
|------|------|------|
| 框架 | Vue 3 + TypeScript | Composition API |
| 构建 | Vite | 开发服务器 + 生产构建 |
| 状态管理 | Pinia | 响应式 Store |
| 样式 | Tailwind CSS 4 | 原子化 CSS |
| 国际化 | vue-i18n | 中英文双语 |
| 图表 | Plotly.js | 交互式科学图表 |
| 导出 | SheetJS + file-saver | XLSX/CSV 导出 |
| 公式 | KaTeX | LaTeX 公式渲染 |
| 测试 | Vitest | 单元测试 |

---

## 快速开始

```bash
git clone https://github.com/dfterok/surforce.git
cd surforce
npm install
npm run dev     # 开发服务器
npm test        # 运行测试
npm run build   # 生产构建
```

---

## 参考文献

### DLVO 理论与胶体力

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

### 表面络合模型 (SCM)

11. Stumm, W., Huang, C.P., Jenkins, S.R. (1970). Specific chemical interaction affecting the stability of dispersed systems. *Croat. Chem. Acta*, 42, 223–245.
12. Stumm, W., Morgan, J.J. (1996). *Aquatic Chemistry: Chemical Equilibria and Rates in Natural Waters* (3rd ed.). Wiley. — 2-pK 质子化模型的理论基础。
13. Davis, J.A., Leckie, J.O. (1978). Surface ionization and complexation at the oxide/water interface. *J. Colloid Interface Sci.*, 63(3), 480–499. — 扩散层模型 (DLM) 的经典论文。
14. Stumm, W., Kummert, R., Sigg, L. (1980). A ligand exchange model for the adsorption of inorganic and organic ligands at hydrous oxide interfaces. *Croat. Chem. Acta*, 53, 291–306.
15. Hayes, K.F., Leckie, J.O. (1987). Modeling ionic strength effects on cation adsorption at hydrous oxide/solution interfaces. *J. Colloid Interface Sci.*, 115(2), 564–572. — 三层模型 (TLM) 的核心论文。
16. Dzombak, D.A., Morel, F.M.M. (1990). *Surface Complexation Modeling: Hydrous Ferric Oxide.* Wiley. — DLM 应用于水合氧化铁的系统专著，提供完整的表面络合常数数据库。
17. Goldberg, S., Criscenti, L.J., Turner, D.R., Davis, J.A., Cantrell, K.J. (2007). Adsorption–desorption processes in subsurface reactive transport modeling. *Vadose Zone J.*, 6(3), 407–435. — SCM 模型综述与比较。
18. Sahai, N., Sverjensky, D.A. (1997). Evaluation of internally consistent parameters for the triple-layer model by the systematic analysis of oxide surface titration data. *Geochim. Cosmochim. Acta*, 61(14), 2801–2826. — TLM 参数（C₁, C₂）的系统标定。
19. Hiemstra, T., Van Riemsdijk, W.H. (1996). A surface structural approach to ion adsorption: The charge distribution (CD) model. *J. Colloid Interface Sci.*, 179(2), 488–508. — 电荷分布模型，SCM 的重要发展。
20. Lützenkirchen, J. (2002). A consistent non-electrostatic approach to modelling surface complexation at the mineral/water interface. *Environ. Sci. Technol.*, 36(5), 1020–1028.

---

## 许可证

MIT
