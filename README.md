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
| DLVO 合力 | P_DLVO | EDL + vdW | Pa |
| 净力 | P_net | EDL + vdW + 水化 | Pa |

### 三种电解质类型

- **1:1** — 对称电解质（如 NaCl, KCl）
- **1:2** — 非对称电解质（如 Na₂SO₄）
- **2:1** — 非对称电解质（如 CaCl₂, MgCl₂）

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

- 6 种曲线类型可叠加显示：EDL、van der Waals、水化力、DLVO、净力、电场
- 支持多浓度叠加对比（如同时显示 c = 10⁻⁴, 10⁻³, 10⁻², 10⁻¹ mol/L 的曲线）
- 线性 / 对数坐标轴切换
- Plotly.js 交互式图表：缩放、平移、hover tooltip、PNG 导出

### 批量计算与数据导出

- 支持多浓度 × 多距离的笛卡尔积批量计算
- 14 列结果表格（浓度、距离、κ、Debye 长度、ψ₀、ψ_mid、ψ(x)、σ₀、E、各力分量）
- 一键导出为 XLSX 或 CSV 文件

---

## 技术架构

```
surforce/
├── src/
│   ├── engine/                  # 物理计算引擎（纯 TypeScript，无框架依赖）
│   │   ├── types.ts             # 类型定义（枚举、接口）
│   │   ├── constants.ts         # 物理常数 & 默认参数
│   │   ├── math-utils.ts        # Newton-Raphson / 二分法数值求解器
│   │   ├── kappa.ts             # Debye 参数
│   │   ├── surface-potential.ts # 表面势（3 种电解质分支）
│   │   ├── mid-potential.ts     # 中间面势
│   │   ├── x-potential.ts       # 距离 x 处势
│   │   ├── charge-density.ts    # Grahame 方程
│   │   ├── electric-field.ts    # 电场强度
│   │   ├── pipeline.ts          # 单点计算编排
│   │   ├── sweep.ts             # 距离扫描（曲线生成）
│   │   ├── batch.ts             # 批量计算
│   │   └── forces/              # 5 个力分量
│   │       ├── edl.ts           # 双电层排斥力
│   │       ├── vdw.ts           # van der Waals 吸引力
│   │       ├── hydration.ts     # 水化排斥力
│   │       ├── dlvo.ts          # DLVO 合力
│   │       └── net.ts           # 净力
│   ├── stores/                  # Pinia 状态管理
│   │   ├── parameters.ts        # 输入参数（含 localStorage 持久化）
│   │   ├── results.ts           # 单点计算结果
│   │   ├── chart.ts             # 图表配置
│   │   └── batch.ts             # 批量计算状态
│   ├── components/
│   │   ├── input/               # 参数输入面板
│   │   ├── results/             # 结果展示面板
│   │   ├── charts/              # 图表组件（Plotly.js）
│   │   ├── batch/               # 批量计算组件
│   │   └── shared/              # 共享组件（KaTeX 公式渲染）
│   ├── composables/             # Vue 组合式函数
│   ├── i18n/                    # 国际化（中文 / 英文）
│   └── views/                   # 页面视图
└── tests/
    └── validation/
        └── parity.test.ts       # SI 单位系统验证测试
```

### 技术栈

| 类别 | 技术 | 版本 | 用途 |
|------|------|------|------|
| 框架 | Vue 3 | 3.5 | Composition API + `<script setup>` |
| 语言 | TypeScript | 6.0 | 类型安全 |
| 构建 | Vite | 8.0 | 开发服务器 + 生产构建 |
| 状态管理 | Pinia | 2.3 | 响应式 Store |
| 路由 | Vue Router | 4.6 | SPA 导航 |
| 样式 | Tailwind CSS | 4.3 | 原子化 CSS |
| 国际化 | vue-i18n | 11.4 | 中英文双语 |
| 数学 | mathjs | 15.2 | tanh/atanh 溢出保护 |
| 图表 | Plotly.js | 3.5 | 交互式科学图表 |
| 导出 | SheetJS (xlsx) | 0.18 | Excel 导出 |
| 导出 | file-saver | 2.0 | 文件下载 |
| 公式 | KaTeX | 0.17 | LaTeX 公式渲染 |
| 测试 | Vitest | 4.1 | 单元测试 |

---

## 单位体系

全部计算采用 **国际单位制 (SI)**：

| 参数 | 符号 | 单位 | 说明 |
|------|------|------|------|
| 气体常数 | R | J/(K·mol) | 默认 8.314 |
| 温度 | T | K | 默认 298 |
| 法拉第常数 | F | C/mol | 默认 96485 |
| 介电常数 | ε | F/m | ε₀εᵣ，水 ≈ 7.08×10⁻¹⁰ |
| Hamaker 常数 | A | J | 默认 5×10⁻²⁰ |
| 浓度 | c | mol/L | 内部转换为 mol/m³ |
| 距离 | d | nm | 内部转换为 m |
| 力 | P | Pa | 所有力分量统一输出 Pa |

Debye 长度验证：对于 25°C 水中 1:1 电解质，κ⁻¹ ≈ 0.304/√c(mol/L) nm。

---

## 快速开始

```bash
# 克隆仓库
git clone https://github.com/dfterok/surforce.git
cd surforce

# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 运行测试
npm test

# 生产构建
npm run build
```

---

## 计算模式

### 方程模式（Equation）

由 CEC、比表面积 S 和 Debye 参数 κ 通过电荷平衡方程自动求解表面势 ψ₀。物理上自洽，ψ₀ 随浓度和离子类型自动调整。

### 手动模式（Manual）

用户直接指定 ψ₀ 值，跳过电荷平衡求解。适用于已知表面势的实验条件。

---

## 参考文献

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

---

## 许可证

MIT
