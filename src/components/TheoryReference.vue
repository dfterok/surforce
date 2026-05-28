<script setup lang="ts">
import { ref } from 'vue'
import FormulaDisplay from './shared/FormulaDisplay.vue'

const showTheory = ref(false)

function toggle() { showTheory.value = !showTheory.value }
</script>

<template>
  <div class="mt-4">
    <button
      @click="toggle"
      class="w-full py-2 px-4 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg text-sm text-gray-600 flex items-center justify-between transition-colors"
    >
      <span class="font-medium">理论公式与参考文献 / Theory &amp; References</span>
      <span class="text-xs">{{ showTheory ? '▲ 收起' : '▼ 展开' }}</span>
    </button>

    <div v-if="showTheory" class="mt-3 space-y-6 text-sm text-gray-700">
      <!-- 1. Input Parameters -->
      <section>
        <h3 class="font-semibold text-gray-800 border-b pb-1 mb-3">1. 输入参数 / Input Parameters</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3">
          <div>
            <p class="font-medium text-gray-800">R — 气体常数 / Gas Constant</p>
            <p class="text-gray-600 text-xs mt-1">理想气体常数，R = 8.314 J/(K·mol)，用于热力学公式中将温度与能量关联。</p>
          </div>
          <div>
            <p class="font-medium text-gray-800">T — 温度 / Temperature</p>
            <p class="text-gray-600 text-xs mt-1">绝对温度（K）。影响 Debye 长度、表面势及所有力的计算。</p>
          </div>
          <div>
            <p class="font-medium text-gray-800">F — 法拉第常数 / Faraday Constant</p>
            <p class="text-gray-600 text-xs mt-1">F = 96485 C/mol，1 摩尔电子的电荷量，连接电势与化学势。</p>
          </div>
          <div>
            <p class="font-medium text-gray-800">CEC — 阳离子交换容量 / Cation Exchange Capacity</p>
            <p class="text-gray-600 text-xs mt-1">单位质量黏土矿物可交换的阳离子量（cmol/kg）。决定表面电荷密度，进而决定表面势 ψ₀。</p>
          </div>
          <div>
            <p class="font-medium text-gray-800">S — 比表面积 / Specific Surface Area</p>
            <p class="text-gray-600 text-xs mt-1">单位质量颗粒的总表面积（m²/g）。与 CEC 共同决定表面电荷密度 σ₀ = CEC·κ/(S·Z)×10⁻⁷。</p>
          </div>
          <div>
            <p class="font-medium text-gray-800">d — 板间距 / Plate Separation</p>
            <p class="text-gray-600 text-xs mt-1">两平行板之间的距离（nm）。DLVO 力随距离变化的横坐标。</p>
          </div>
          <div>
            <p class="font-medium text-gray-800">ε — 介电常数 / Permittivity</p>
            <p class="text-gray-600 text-xs mt-1">溶剂的绝对介电常数 ε₀εᵣ（F/m）。水的 ε ≈ 7.08×10⁻¹⁰ F/m（εᵣ≈80）。影响 Debye 长度和电荷密度。</p>
          </div>
          <div>
            <p class="font-medium text-gray-800">A — Hamaker 常数 / Hamaker Constant</p>
            <p class="text-gray-600 text-xs mt-1">表征物质间 van der Waals 相互作用强度（J）。典型值：10⁻²⁰ ~ 10⁻¹⁹ J。</p>
          </div>
          <div>
            <p class="font-medium text-gray-800">c — 电解质浓度 / Electrolyte Concentration</p>
            <p class="text-gray-600 text-xs mt-1">溶液中电解质的摩尔浓度（mol/L）。浓度越高，Debye 长度越短，双电层越压缩。</p>
          </div>
          <div>
            <p class="font-medium text-gray-800">离子类型与 γ / Ion Type &amp; γ</p>
            <p class="text-gray-600 text-xs mt-1">不同阳离子（Li⁺, Na⁺, K⁺, Cs⁺）具有特异性系数 γ：Li=1.0, Na=1.11, K=1.699, Cs=2.506。γ 反映离子的水合效应和极化率差异。γ 越大，等效价态越高，双电层排斥力越强。这些经验值来源于 Pashley (1981) 对云母表面力的直接测量。</p>
          </div>
          <div>
            <p class="font-medium text-gray-800">电解质类型 / Electrolyte Type</p>
            <p class="text-gray-600 text-xs mt-1 mb-2">表示溶液中阳离子与阴离子的数目比。不同类型对应不同的 Poisson-Boltzmann 方程解析解：</p>
            <ul class="text-gray-600 text-xs space-y-1 ml-3 list-disc list-inside">
              <li><strong>1:1</strong> — 对称电解质（如 NaCl, KCl）：正负离子均为一价，Poisson-Boltzmann 方程有最简单的解析形式，使用 tanh/artanh 函数。</li>
              <li><strong>1:2</strong> — 非对称电解质（如 Na₂SO₄, K₂CO₃）：2 个一价阳离子、1 个二价阴离子。双电层结构不对称，表面势方程需额外处理二价阴离子的贡献。</li>
              <li><strong>2:1</strong> — 非对称电解质（如 CaCl₂, MgCl₂）：1 个二价阳离子、2 个一价阴离子。二价阳离子对表面势有更强的屏蔽效应，相同浓度下 κ 更大。</li>
            </ul>
          </div>
          <div>
            <p class="font-medium text-gray-800">计算模式 / Calculation Mode</p>
            <p class="text-gray-600 text-xs mt-1 mb-2">确定表面势 ψ₀ 的获取方式：</p>
            <ul class="text-gray-600 text-xs space-y-1 ml-3 list-disc list-inside">
              <li><strong>方程模式 (Equation)</strong> — 由 CEC、比表面积 S 和 Debye 长度 κ 通过电荷平衡方程数值求解 ψ₀。这是物理上自洽的方法，ψ₀ 随浓度和离子类型自动调整。</li>
              <li><strong>手动模式 (Manual)</strong> — 用户直接输入 ψ₀ 值（V），跳过电荷平衡求解。适用于已知表面势的实验条件，或需要探索特定 ψ₀ 对力曲线影响的场景。</li>
            </ul>
          </div>
        </div>
      </section>

      <!-- 2. Debye Length -->
      <section>
        <h3 class="font-semibold text-gray-800 border-b pb-1 mb-3">2. Debye 长度 κ / Debye Length</h3>
        <p class="text-gray-600 text-xs mb-2">Debye 长度的倒数 κ 表征双电层的厚度。κ 越大（Debye 长度越短），双电层越压缩。</p>
        <div class="bg-gray-50 rounded p-3 mb-2">
          <FormulaDisplay latex="\kappa = \sqrt{\frac{2F^2 Z^2 c}{\varepsilon R T}}" />
        </div>
        <p class="text-gray-600 text-xs">其中 c 为 mol/m³，ε 为 F/m。Debye 长度 κ⁻¹（nm）= 1/κ × 10⁹。对于 25°C 水中 1:1 电解质：κ⁻¹ ≈ 0.304/√c(mol/L) nm。</p>
      </section>

      <!-- 3. Surface Potential -->
      <section>
        <h3 class="font-semibold text-gray-800 border-b pb-1 mb-3">3. 表面势 ψ₀ / Surface Potential</h3>
        <p class="text-gray-600 text-xs mb-2">由 CEC 电荷平衡方程求解，将表面电荷密度与 Poisson-Boltzmann 方程耦合。通过 Newton-Raphson 法数值求解非线性方程。</p>

        <p class="font-medium text-gray-700 text-xs mb-1">1:1 电解质（如 NaCl）：</p>
        <div class="bg-gray-50 rounded p-3 mb-2">
          <FormulaDisplay latex="\sigma_0 = \frac{\text{CEC} \cdot \kappa}{S \cdot Z} \times 10^{-7}" />
        </div>
        <p class="text-gray-600 text-xs mb-2">求解电荷平衡方程后，表面势由 Gouy-Chapman 解给出：</p>
        <div class="bg-gray-50 rounded p-3 mb-2">
          <FormulaDisplay latex="\psi_0 = -\frac{2RT}{ZF}\ln\!\left(\frac{1-a}{1+a}\right)" />
        </div>

        <p class="font-medium text-gray-700 text-xs mb-1">1:2 电解质（如 Na₂SO₄, K₂CO₃）：</p>
        <div class="bg-gray-50 rounded p-3 mb-2">
          <FormulaDisplay latex="\psi_0 = -\frac{RT}{F}\ln\!\left(\frac{b^2+4b+1}{b^2-2b+1}\right)" />
        </div>

        <p class="font-medium text-gray-700 text-xs mb-1">2:1 电解质（如 CaCl₂, MgCl₂）：</p>
        <div class="bg-gray-50 rounded p-3 mb-2">
          <FormulaDisplay latex="\psi_0 = -\frac{RT}{F}\ln\!\left(\frac{(e^{2g}+1)^2}{e^{4g}-4e^{2g}+1}\right)" />
        </div>
      </section>

      <!-- 4. Midplane Potential -->
      <section>
        <h3 class="font-semibold text-gray-800 border-b pb-1 mb-3">4. 中间面势 ψ_mid / Midplane Potential</h3>
        <p class="text-gray-600 text-xs mb-2">两平行板中间位置的电势。通过数值求解 Poisson-Boltzmann 方程获得，结果钳制为负值（排斥体系）。</p>
        <div class="bg-gray-50 rounded p-3">
          <FormulaDisplay latex="\frac{\pi}{2}\left(1+\frac{1}{4}e^{2y}+\frac{1.69}{5.76}e^{4y}\right) - \arcsin\!\left(e^{\frac{ZF(\psi_0-\psi_{mid})}{2RT}}\right) - \frac{1}{4}\kappa d\cdot e^{-\frac{ZF\psi_{mid}}{2RT}} = 0" />
        </div>
      </section>

      <!-- 5. Potential at distance x -->
      <section>
        <h3 class="font-semibold text-gray-800 border-b pb-1 mb-3">5. 距离 x 处电势 ψ(x) / Potential at Distance</h3>

        <p class="font-medium text-gray-700 text-xs mb-1">1:1 电解质（Gouy-Chapman 解析解）：</p>
        <div class="bg-gray-50 rounded p-3 mb-2">
          <FormulaDisplay latex="\psi(x) = \frac{4RT}{ZF}\operatorname{artanh}\!\left[\tanh\!\left(\frac{ZF\psi_0}{4RT}\right)\cdot e^{-\kappa x}\right]" />
        </div>

        <p class="font-medium text-gray-700 text-xs mb-1">1:2 电解质（如 Na₂SO₄）：</p>
        <div class="bg-gray-50 rounded p-3 mb-2">
          <FormulaDisplay latex="\psi(x) = -\frac{RT}{F}\ln\!\left(1+\frac{6\,i\,e^{\kappa x}}{(i\,e^{\kappa x}-1)^2}\right)" />
        </div>

        <p class="font-medium text-gray-700 text-xs mb-1">2:1 电解质（如 CaCl₂）：</p>
        <div class="bg-gray-50 rounded p-3 mb-2">
          <FormulaDisplay latex="\psi(x) = \frac{RT}{F}\ln\!\left(\frac{3}{2}\tanh^2\!\left(\frac{\kappa x}{2}+i\right)-\frac{1}{2}\right)" />
        </div>
      </section>

      <!-- 6. Charge Density -->
      <section>
        <h3 class="font-semibold text-gray-800 border-b pb-1 mb-3">6. 表面电荷密度 σ / Surface Charge Density</h3>
        <p class="text-gray-600 text-xs mb-2">Grahame 方程：由表面势和体相离子浓度计算表面电荷密度。</p>
        <div class="bg-gray-50 rounded p-3">
          <FormulaDisplay latex="\sigma = \sqrt{2\varepsilon R T\left[c_1\!\left(e^{-Z_1F\psi_0/RT}-1\right)+c_2\!\left(e^{-Z_2F\psi_0/RT}-1\right)\right]}" />
        </div>
        <p class="text-gray-600 text-xs mt-1">其中 c₁, Z₁ 和 c₂, Z₂ 为正、负离子的浓度 (mol/m³) 和价态，随电解质类型 (1:1, 1:2, 2:1) 不同。结果单位 C/m²。</p>
      </section>

      <!-- 7. Electric Field -->
      <section>
        <h3 class="font-semibold text-gray-800 border-b pb-1 mb-3">7. 电场强度 E / Electric Field</h3>
        <div class="bg-gray-50 rounded p-3">
          <FormulaDisplay latex="E = -\sqrt{\frac{2RT}{\varepsilon}\cdot c_{\text{SI}}\cdot\left(e^{-ZF\psi(x)/RT}-1\right)}" />
        </div>
        <p class="text-gray-600 text-xs mt-1">其中 c_SI 为 mol/m³，ε 为 F/m。结果单位 V/m。</p>
      </section>

      <!-- 8. pH-Dependent Surface Potential -->
      <section>
        <h3 class="font-semibold text-gray-800 border-b pb-1 mb-3">8. pH 依赖表面势 / pH-Dependent Surface Potential</h3>
        <p class="text-gray-600 text-xs mb-3">
          对于可变电荷表面（如氧化物）和具有边面可变电荷的黏土矿物，表面电荷和电势受溶液 pH 控制。
          本模块采用 <strong>2-pK 表面络合模型（2-pK Surface Complexation Model）</strong>，结合 CEC 永久电荷，自洽求解表面电势 ψ₀。
        </p>

        <p class="font-medium text-gray-700 text-xs mb-2">8.1 模型参数：</p>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-2 mb-3">
          <div>
            <p class="font-medium text-gray-800 text-xs">N<sub>s</sub> — 表面位点密度</p>
            <p class="text-gray-600 text-xs mt-1">单位面积上可参与质子反应的表面羟基数量（μmol/m²）。典型值：氧化物 2–20 μmol/m²，黏土边面 0.5–5 μmol/m²。</p>
          </div>
          <div>
            <p class="font-medium text-gray-800 text-xs">pK<sub>a1</sub> — 质子化常数</p>
            <p class="text-gray-600 text-xs mt-1">反应 ≡SOH₂⁺ ⇌ ≡SOH + H⁺ 的平衡常数负对数。pK<sub>a1</sub> 越小，表面越容易质子化（低 pH 时带正电）。典型值：3–6。</p>
          </div>
          <div>
            <p class="font-medium text-gray-800 text-xs">pK<sub>a2</sub> — 去质子化常数</p>
            <p class="text-gray-600 text-xs mt-1">反应 ≡SOH ⇌ ≡SO⁻ + H⁺ 的平衡常数负对数。pK<sub>a2</sub> 越小，表面越容易去质子化（高 pH 时带负电）。典型值：7–11。</p>
          </div>
        </div>

        <p class="font-medium text-gray-700 text-xs mb-1">8.2 表面反应方程：</p>
        <div class="bg-gray-50 rounded p-3 mb-2">
          <FormulaDisplay latex="\equiv\!\text{SOH}_2^+ \;\rightleftharpoons\; \equiv\!\text{SOH} + \text{H}^+_s \qquad K_{a1} = 10^{-\text{p}K_{a1}}" />
        </div>
        <div class="bg-gray-50 rounded p-3 mb-3">
          <FormulaDisplay latex="\equiv\!\text{SOH} \;\rightleftharpoons\; \equiv\!\text{SO}^- + \text{H}^+_s \qquad K_{a2} = 10^{-\text{p}K_{a2}}" />
        </div>

        <p class="font-medium text-gray-700 text-xs mb-1">8.3 表面质子浓度（Boltzmann 校正）：</p>
        <div class="bg-gray-50 rounded p-3 mb-3">
          <FormulaDisplay latex="[\text{H}^+]_s = 10^{-\text{pH}} \cdot \exp\!\left(-\frac{F\psi_0}{RT}\right)" />
        </div>
        <p class="text-gray-600 text-xs mb-3">表面电势 ψ₀ 影响质子在表面的局部浓度：负电势吸引质子，使表面 pH 低于体相 pH。</p>

        <p class="font-medium text-gray-700 text-xs mb-1">8.4 永久电荷密度（CEC）：</p>
        <div class="bg-gray-50 rounded p-3 mb-3">
          <FormulaDisplay latex="\sigma_{\text{perm}} = -\frac{F \cdot \text{CEC} \times 0.01}{S \times 1000} \quad (\text{C/m}^2)" />
        </div>
        <p class="text-gray-600 text-xs mb-3">黏土矿物的永久结构负电荷（由同晶替代产生）。CEC 单位 cmol/kg，S 单位 m²/g。对于纯氧化物表面，设 CEC = 0 即可。</p>

        <p class="font-medium text-gray-700 text-xs mb-1">8.5 pH 依赖电荷密度（2-pK 模型）：</p>
        <div class="bg-gray-50 rounded p-3 mb-3">
          <FormulaDisplay latex="\sigma_{\text{pH}} = F \cdot N_s \times 10^{-6} \cdot \frac{[\text{H}^+]_s / K_{a1} \;-\; K_{a2} / [\text{H}^+]_s}{1 \;+\; [\text{H}^+]_s / K_{a1} \;+\; K_{a2} / [\text{H}^+]_s} \quad (\text{C/m}^2)" />
        </div>
        <p class="text-gray-600 text-xs mb-3">低 pH 时质子化位点 ≡SOH₂⁺ 占主导，σ<sub>pH</sub> > 0（正电荷）；高 pH 时去质子化位点 ≡SO⁻ 占主导，σ<sub>pH</sub> < 0（负电荷）。</p>

        <p class="font-medium text-gray-700 text-xs mb-1">8.6 自洽求解方程：</p>
        <div class="bg-gray-50 rounded p-3 mb-3">
          <FormulaDisplay latex="\sigma_{\text{perm}} + \sigma_{\text{pH}}(\psi_0, \text{pH}) = \sigma_{\text{Gouy}}(\psi_0)" />
        </div>
        <p class="text-gray-600 text-xs mb-3">
          左边为总表面电荷（永久 + pH 依赖），右边为 Gouy-Chapman 扩散层电荷（Grahame 方程）。
          通过 Newton-Raphson 法迭代求解 ψ₀，使得表面电荷与扩散层电荷自洽平衡。
          求得 ψ₀ 后，其余计算（中间面势、各项作用力等）与常规 DLVO 管线完全相同。
        </p>

        <p class="font-medium text-gray-700 text-xs mb-1">8.7 零净质子电荷点（PZNPC）：</p>
        <div class="bg-gray-50 rounded p-3 mb-2">
          <FormulaDisplay latex="\text{pH}_{\text{PZNPC}} = \frac{\text{p}K_{a1} + \text{p}K_{a2}}{2}" />
        </div>
        <p class="text-gray-600 text-xs mb-3">当 pH = PZNPC 时，σ<sub>pH</sub> ≈ 0（纯 2-pK 部分）。对于黏土矿物，总零电荷点还受 CEC 永久电荷影响。</p>

        <p class="font-medium text-gray-700 text-xs mb-1">8.8 适用体系：</p>
        <ul class="text-gray-600 text-xs space-y-1 ml-3 list-disc list-inside mb-3">
          <li><strong>黏土矿物</strong>（蒙脱石、高岭石、伊利石等）：永久负电荷（CEC > 0）+ pH 依赖边面电荷。ψ₀ 通常为负值，随 pH 升高变得更负。</li>
          <li><strong>氧化物</strong>（SiO₂、Al₂O₃、TiO₂、Fe₂O₃ 等）：纯 pH 依赖电荷，设 CEC = 0。ψ₀ 可正可负，取决于 pH 与 PZNPC 的关系。</li>
          <li><strong>氢氧化物</strong>（Fe(OH)₃、Al(OH)₃ 等）：类似氧化物，但 pK 值不同，PZNPC 偏碱性。</li>
        </ul>
      </section>

      <!-- 9. Forces -->
      <section>
        <h3 class="font-semibold text-gray-800 border-b pb-1 mb-3">9. 各项作用力 / Interaction Forces</h3>

        <p class="font-medium text-gray-700 mb-1">9.1 EDL 力（双电层排斥力）：</p>
        <div class="bg-gray-50 rounded p-3 mb-3">
          <FormulaDisplay latex="P_{\text{EDL}} = 2RTc_{\text{SI}}\left[\cosh\!\left(\frac{ZF\psi_{mid}}{RT}\right)-1\right]\;\text{(Pa)}" />
        </div>
        <p class="text-gray-600 text-xs mb-3">两板间重叠双电层产生的渗透排斥压。c_SI 为 mol/m³，结果直接输出 Pa。</p>

        <p class="font-medium text-gray-700 mb-1">9.2 van der Waals 力（范德华引力）：</p>
        <div class="bg-gray-50 rounded p-3 mb-3">
          <FormulaDisplay latex="P_{\text{vdW}} = -\frac{A}{6\pi d^3}\;\text{(Pa)}" />
        </div>
        <p class="text-gray-600 text-xs mb-3">平板间 Hamaker 均匀介质近似下的 van der Waals 吸引力。A 为 Hamaker 常数 (J)，d 为板间距 (m)。</p>

        <p class="font-medium text-gray-700 mb-1">9.3 水化力（短程排斥）：</p>
        <div class="bg-gray-50 rounded p-3 mb-3">
          <FormulaDisplay latex="P_{\text{hy}} = 3.374\times 10^9 \cdot \exp(-5.76\,d_{\text{nm}})\;\text{(Pa)}" />
        </div>
        <p class="text-gray-600 text-xs mb-3">短程指数衰减排斥力，d_nm 为距离 (nm)，特征衰减长度约 0.174 nm。本工具的独有特色。</p>

        <p class="font-medium text-gray-700 mb-1">9.4 疏水力（Hydrophobic Force）：</p>
        <div class="bg-gray-50 rounded p-3 mb-3">
          <FormulaDisplay latex="P_{\text{hydrophobic}} = -\frac{K_{123}}{12\pi d^3}\exp\!\left(-\frac{d}{\lambda}\right)\;\text{(Pa)}" />
        </div>
        <p class="text-gray-600 text-xs mb-3">疏水表面间的长程吸引力。K₁₂₃ 为等效 Hamaker 常数 (J)，λ 为衰减波长 (m)。该力可显著增强疏水颗粒间的团聚。参考文献：Israelachvili (2011) Chapter 14。</p>

        <p class="font-medium text-gray-700 mb-1">9.5 Lewis 酸碱力（Acid-Base Force）：</p>
        <div class="bg-gray-50 rounded p-3 mb-3">
          <FormulaDisplay latex="P_{\text{AB}} = -\frac{K_{\text{AB}}}{12\pi d^3}\exp\!\left(-\frac{d}{\lambda_{\text{AB}}}\right)\;\text{(Pa)}" />
        </div>
        <p class="text-gray-600 text-xs mb-3">极性表面间的 Lewis 酸碱（电子给受体）相互作用。K<sub>AB</sub> 可由水接触角 θ 通过 van Oss-Chaudhury-Good 理论计算：</p>
        <div class="bg-gray-50 rounded p-3 mb-3">
          <FormulaDisplay latex="K_{\text{AB}} = 6\pi\left[\sqrt{\gamma_1^{\text{LW}}\gamma_2^{\text{LW}}}(1+\cos\theta_1)(1+\cos\theta_2)\right]" />
        </div>
        <p class="text-gray-600 text-xs mb-3">参考文献：van Oss et al. (1988), Israelachvili (2011)。</p>

        <p class="font-medium text-gray-700 mb-1">9.6 DLVO 合力：</p>
        <div class="bg-gray-50 rounded p-3 mb-3">
          <FormulaDisplay latex="P_{\text{DLVO}} = P_{\text{EDL}} + P_{\text{vdW}}" />
        </div>

        <p class="font-medium text-gray-700 mb-1">9.7 XDLVO 合力：</p>
        <div class="bg-gray-50 rounded p-3 mb-3">
          <FormulaDisplay latex="P_{\text{XDLVO}} = P_{\text{EDL}} + P_{\text{vdW}} + P_{\text{hydrophobic}} + P_{\text{AB}}" />
        </div>

        <p class="font-medium text-gray-700 mb-1">9.8 净力（含水化力）：</p>
        <div class="bg-gray-50 rounded p-3 mb-3">
          <FormulaDisplay latex="P_{\text{net}} = P_{\text{EDL}} + P_{\text{vdW}} + P_{\text{hy}} + P_{\text{hydrophobic}} + P_{\text{AB}}" />
        </div>
      </section>

      <!-- 10. Geometry -->
      <section>
        <h3 class="font-semibold text-gray-800 border-b pb-1 mb-3">10. 几何构型与 Derjaguin 近似 / Geometry &amp; Derjaguin Approximation</h3>
        <p class="text-gray-600 text-xs mb-3">本工具支持三种几何构型。对于非平板体系，采用 <strong>Derjaguin 近似</strong> 将平板压力 P(Pa) 转换为颗粒间作用力 F(N)。</p>

        <p class="font-medium text-gray-700 mb-1">10.1 平板-平板 (Plate–Plate)：</p>
        <p class="text-gray-600 text-xs mb-3">直接输出压力 P (Pa)。适用于层状黏土颗粒间相互作用、薄膜力分析等。</p>

        <p class="font-medium text-gray-700 mb-1">10.2 球-平板 (Sphere–Plate) — Derjaguin 近似：</p>
        <div class="bg-gray-50 rounded p-3 mb-3">
          <FormulaDisplay latex="F_{\text{sphere-plate}} = 2\pi R_1 \cdot P_{\text{plate}} \quad (N)" />
        </div>
        <p class="text-gray-600 text-xs mb-3">R₁ 为球的半径 (m)。Derjaguin 近似要求 R₁ ≫ d（球半径远大于表面间距），在此条件下可将弯曲表面局部近似为平板。</p>

        <p class="font-medium text-gray-700 mb-1">10.3 球-球 (Sphere–Sphere) — Derjaguin 近似：</p>
        <div class="bg-gray-50 rounded p-3 mb-3">
          <FormulaDisplay latex="F_{\text{sphere-sphere}} = 2\pi R_{\text{eff}} \cdot P_{\text{plate}}, \quad R_{\text{eff}} = \frac{R_1 R_2}{R_1 + R_2}" />
        </div>
        <p class="text-gray-600 text-xs mb-3">R<sub>eff</sub> 为有效半径（调和平均）。当 R₁ = R₂ = R 时，R<sub>eff</sub> = R/2。Derjaguin 近似对等径球的适用范围为 R/d > 10。</p>

        <p class="text-gray-600 text-xs mb-2">Derjaguin 近似的适用条件和局限性：</p>
        <ul class="text-gray-600 text-xs space-y-1 ml-3 list-disc list-inside mb-3">
          <li>要求颗粒半径远大于表面间距（R/d > 10），对纳米颗粒需谨慎使用。</li>
          <li>忽略了表面曲率对双电层结构的影响，在间距较大时误差增大。</li>
          <li>对于精确计算，可采用 SEI（Surface Element Integration）方法。</li>
        </ul>
      </section>

      <!-- 11. Stability Analysis -->
      <section>
        <h3 class="font-semibold text-gray-800 border-b pb-1 mb-3">11. 稳定性分析 / Colloidal Stability Analysis</h3>
        <p class="text-gray-600 text-xs mb-3">基于经典 DLVO 理论的胶体稳定性分析，通过分析 DLVO 能量-距离曲线（P<sub>DLVO</sub> = P<sub>EDL</sub> + P<sub>vdW</sub>）提取关键稳定性指标。注意：此处使用 DLVO 力（不含水化力），因为 CCC 等概念基于经典 DLVO 理论。</p>

        <p class="font-medium text-gray-700 mb-1">11.1 能量-距离曲线构建：</p>
        <p class="text-gray-600 text-xs mb-2">对于平板构型，相互作用能（单位面积）通过对 DLVO 压力积分获得：</p>
        <div class="bg-gray-50 rounded p-3 mb-3">
          <FormulaDisplay latex="V(d) = \int_d^{\infty} P_{\text{DLVO}}(d')\,\text{d}d' \quad (\text{J/m}^2)" />
        </div>
        <p class="text-gray-600 text-xs mb-3">对于球体构型，采用 Derjaguin 近似将力转换为相互作用能：F(d) = 2πR<sub>eff</sub>·P(d)，再积分得到 V(d) (J)。</p>

        <p class="font-medium text-gray-700 mb-1">11.2 能量垒 V<sub>max</sub> / Energy Barrier：</p>
        <p class="text-gray-600 text-xs mb-3">能量-距离曲线上的最大值。能量垒越高，胶体越稳定。当 V<sub>max</sub> / k<sub>B</sub>T > 15 时，体系被认为是稳定的；1 &lt; V<sub>max</sub> / k<sub>B</sub>T &lt; 15 为慢速凝聚区；V<sub>max</sub> / k<sub>B</sub>T &lt; 1 为快速凝聚区。</p>

        <p class="font-medium text-gray-700 mb-1">11.3 初级最小值 V₁ / Primary Minimum：</p>
        <p class="text-gray-600 text-xs mb-3">最小距离处的能量值，对应颗粒紧密接触状态。通常为深负值（强吸引），代表不可逆团聚。</p>

        <p class="font-medium text-gray-700 mb-1">11.4 次级最小值 V₂ / Secondary Minimum：</p>
        <p class="text-gray-600 text-xs mb-3">能量垒之后的浅势阱。次级最小值中的团聚通常是可逆的。对于较大颗粒（> 1 μm），次级最小值变得显著。</p>

        <p class="font-medium text-gray-700 mb-1">11.5 临界凝聚浓度 CCC / Critical Coagulation Concentration：</p>
        <p class="text-gray-600 text-xs mb-2">使能量垒恰好消失的电解质浓度。通过在 log(c) 空间进行二分搜索确定。对于 1:1 电解质，Schulze-Hardy 规则给出：</p>
        <div class="bg-gray-50 rounded p-3 mb-3">
          <FormulaDisplay latex="\text{CCC} \propto \frac{1}{Z^2} \quad \text{(Schulze-Hardy 规则)}" />
        </div>
        <p class="text-gray-600 text-xs mb-3">CCC 是评价电解质对胶体稳定性影响的关键参数。CCC 越低，说明该电解质越容易引起团聚。</p>

        <p class="font-medium text-gray-700 mb-1">11.6 稳定性比率 W / Stability Ratio：</p>
        <div class="bg-gray-50 rounded p-3 mb-3">
          <FormulaDisplay latex="W = \exp\!\left(\frac{V_{\text{max}}}{k_B T}\right)" />
        </div>
        <p class="text-gray-600 text-xs mb-3">稳定性比率是快凝聚速率与慢凝聚速率之比。W 越大，凝聚越慢。当 W > 10⁵ 时可认为体系长期稳定。k<sub>B</sub> = 1.381×10⁻²³ J/K 为 Boltzmann 常数。</p>

        <p class="font-medium text-gray-700 mb-1">11.7 稳定性状态分类：</p>
        <ul class="text-gray-600 text-xs space-y-1 ml-3 list-disc list-inside mb-3">
          <li><strong>稳定 (Stable)</strong>：V<sub>max</sub> / k<sub>B</sub>T > 15，颗粒几乎不发生团聚。</li>
          <li><strong>慢速凝聚 (Slow Coagulation)</strong>：1 &lt; V<sub>max</sub> / k<sub>B</sub>T &lt; 15，颗粒缓慢团聚，速率受势垒高度控制。</li>
          <li><strong>快速凝聚 (Fast Coagulation)</strong>：V<sub>max</sub> / k<sub>B</sub>T &lt; 1，能量垒几乎不存在，颗粒扩散控制速率团聚。</li>
          <li><strong>无能垒 (No Barrier)</strong>：整个距离范围内无能量极大值，体系热力学不稳定。</li>
        </ul>
      </section>

      <!-- 12. SCM Models -->
      <section>
        <h3 class="font-semibold text-gray-800 border-b pb-1 mb-3">12. 表面络合模型 / Surface Complexation Models (SCM)</h3>
        <p class="text-gray-600 text-xs mb-3">表面络合模型将溶液化学（pH、离子浓度）与表面电荷/电势联系起来，是预测氧化物和黏土矿物表面化学行为的理论框架。本工具支持三种经典 SCM 模型，均基于 2-pK 质子化反应。</p>

        <p class="font-medium text-gray-700 mb-1">12.1 扩散层模型 (DLM / Diffuse Layer Model)：</p>
        <p class="text-gray-600 text-xs mb-3">最简单的 SCM。假设表面电荷直接与扩散层平衡，无 Stern 层。适用于低离子强度（I &lt; 0.1 M）体系。表面电荷-电势关系由 Grahame 方程直接给出。参考文献：Stumm &amp; Morgan (1996), Davis et al. (1978)。</p>

        <p class="font-medium text-gray-700 mb-1">12.2 常电容模型 (CCM / Constant Capacitance Model)：</p>
        <div class="bg-gray-50 rounded p-3 mb-3">
          <FormulaDisplay latex="\sigma_0 = C_1 \cdot \psi_0" />
        </div>
        <p class="text-gray-600 text-xs mb-3">引入内层电容 C₁ (F/m²)，将表面电荷与表面电势线性关联。C₁ 表征内 Helmholtz 面的介电性质。适用于中等离子强度、单一吸附实验数据的拟合。参考文献：Stumm et al. (1980), Goldberg et al. (2007)。</p>

        <p class="font-medium text-gray-700 mb-1">12.3 三层模型 (TLM / Triple Layer Model)：</p>
        <p class="text-gray-600 text-xs mb-2">最复杂的 SCM，包含内层 (o 面)、外层 (β 面) 和扩散层 (d 面)。支持阴/阳离子在 β 面的外层络合。</p>
        <div class="bg-gray-50 rounded p-3 mb-2">
          <FormulaDisplay latex="\sigma_0 + \sigma_\beta + \sigma_d = 0" />
        </div>
        <div class="bg-gray-50 rounded p-3 mb-2">
          <FormulaDisplay latex="\sigma_0 = C_1(\psi_0 - \psi_\beta), \quad \sigma_\beta = C_2(\psi_\beta - \psi_d)" />
        </div>
        <p class="text-gray-600 text-xs mb-3">TLM 引入内层电容 C₁ 和外层电容 C₂，以及阳离子结合常数 log K₊ 和阴离子结合常数 log K₋。适用于宽离子强度范围的数据拟合。参考文献：Hayes &amp; Leckie (1987), Sahai &amp; Sverjensky (1997)。</p>

        <p class="font-medium text-gray-700 mb-1">12.4 TLM 电解质络合反应：</p>
        <div class="bg-gray-50 rounded p-3 mb-2">
          <FormulaDisplay latex="\equiv\!\text{SO}^- + \text{M}^+ = \equiv\!\text{SO}^- \cdot \text{M}^+ \qquad K_+" />
        </div>
        <div class="bg-gray-50 rounded p-3 mb-3">
          <FormulaDisplay latex="\equiv\!\text{SOH}_2^+ + \text{A}^- = \equiv\!\text{SOH}_2^+ \cdot \text{A}^- \qquad K_-" />
        </div>
        <p class="text-gray-600 text-xs mb-3">注意：Surforce 中 log K₊ 和 log K₋ 为直接络合反应的平衡常数，需从文献整体反应常数换算：log K₊ = log K<sub>M</sub> + pK<sub>a2</sub>，log K₋ = log K<sub>A</sub> − pK<sub>a1</sub>。</p>
      </section>

      <!-- 13. SCM Parameter Fitting -->
      <section>
        <h3 class="font-semibold text-gray-800 border-b pb-1 mb-3">13. SCM 参数拟合 / SCM Parameter Fitting</h3>
        <p class="text-gray-600 text-xs mb-3">通过实验数据反向拟合 SCM 模型参数，实现模型与实验的定量对比。</p>

        <p class="font-medium text-gray-700 mb-1">13.1 目标函数（Cost Function）：</p>
        <div class="bg-gray-50 rounded p-3 mb-3">
          <FormulaDisplay latex="\chi^2 = \sum_{i=1}^{N}\left(\frac{y_i^{\text{exp}} - y_i^{\text{model}}(\mathbf{p})}{\sigma_i}\right)^2" />
        </div>
        <p class="text-gray-600 text-xs mb-3">其中 y<sub>i</sub><sup>exp</sup> 为实验观测值，y<sub>i</sub><sup>model</sup>(p) 为模型预测值，σ<sub>i</sub> 为测量不确定度，p 为待拟合参数向量。</p>

        <p class="font-medium text-gray-700 mb-1">13.2 优化算法 — Nelder-Mead 单纯形法：</p>
        <p class="text-gray-600 text-xs mb-3">采用下山单纯形法（Nelder-Mead / Amoeba）进行无梯度优化。该方法不需要计算目标函数的导数，适用于非光滑、多极值的目标函数。支持参数边界约束和多次随机重启以避免局部最优。</p>

        <p class="font-medium text-gray-700 mb-1">13.3 可拟合参数：</p>
        <ul class="text-gray-600 text-xs space-y-1 ml-3 list-disc list-inside mb-3">
          <li><strong>表面化学参数</strong>：pK<sub>a1</sub>、pK<sub>a2</sub>、N<sub>s</sub></li>
          <li><strong>电容参数</strong>：C₁ (CCM/TLM)、C₂ (TLM)</li>
          <li><strong>电解质络合参数</strong>：log K₊、log K₋ (TLM)</li>
          <li><strong>金属离子吸附参数</strong>：各离子的 log K<sub>M</sub></li>
        </ul>

        <p class="font-medium text-gray-700 mb-1">13.4 拟合优度评价：</p>
        <div class="bg-gray-50 rounded p-3 mb-3">
          <FormulaDisplay latex="R^2 = 1 - \frac{\sum(y_i^{\text{exp}} - y_i^{\text{model}})^2}{\sum(y_i^{\text{exp}} - \bar{y})^2}, \quad \text{RMSE} = \sqrt{\frac{1}{N}\sum(y_i^{\text{exp}} - y_i^{\text{model}})^2}" />
        </div>

        <p class="font-medium text-gray-700 mb-1">13.5 支持的数据类型：</p>
        <ul class="text-gray-600 text-xs space-y-1 ml-3 list-disc list-inside mb-3">
          <li><strong>吸附边</strong> (Adsorption Edge)：pH vs % adsorbed，适用于竞争吸附模式。</li>
          <li><strong>表面电荷滴定</strong> (Surface Charge Titration)：pH vs σ<sub>total</sub>，适用于质子化模式。</li>
        </ul>
      </section>

      <!-- References -->
      <section>
        <h3 class="font-semibold text-gray-800 border-b pb-1 mb-3">参考文献 / References</h3>
        <ol class="list-decimal list-inside space-y-2 text-xs text-gray-600">
          <li>
            Derjaguin, B.V., Landau, L. (1941).
            <em>Theory of the stability of strongly charged lyophobic sols and of the adhesion of strongly charged particles in solutions of electrolytes.</em>
            <strong>Acta Physicochim. URSS</strong>, 14, 633–662.
          </li>
          <li>
            Verwey, E.J.W., Overbeek, J.T.G. (1948).
            <em>Theory of the Stability of Lyophobic Colloids.</em>
            Elsevier, Amsterdam.
          </li>
          <li>
            van Olphen, H. (1963).
            <em>An Introduction to Clay Colloid Chemistry.</em>
            Interscience, New York.
          </li>
          <li>
            Sridharan, A., Jayadeva, M.S. (1982).
            <em>Double layer theory and compressibility of clays.</em>
            <strong>Geotechnique</strong>, 32(2), 133–144.
          </li>
          <li>
            Anandarajah, A., Chen, J. (1997).
            <em>Van der Waals attractive force between clay particles in water and contaminants.</em>
            <strong>Soils and Foundations</strong>, 37(2), 27–37.
          </li>
          <li>
            Israelachvili, J.N. (2011).
            <em>Intermolecular and Surface Forces</em> (3rd ed.).
            Academic Press.
          </li>
          <li>
            Hamaker, H.C. (1937).
            <em>The London–van der Waals attraction between spherical particles.</em>
            <strong>Physica</strong>, 4(10), 1058–1072.
          </li>
          <li>
            Grahame, D.C. (1947).
            <em>The electrical double layer and the theory of electrocapillarity.</em>
            <strong>Chemical Reviews</strong>, 41(3), 441–501.
          </li>
          <li>
            Gregory, J. (1981).
            <em>Approximate expressions for retarded van der Waals interaction.</em>
            <strong>Journal of Colloid and Interface Science</strong>, 83(1), 138–145.
          </li>
          <li>
            Pashley, R.M. (1981).
            <em>DLVO and hydration forces between mica surfaces in Li⁺, Na⁺, K⁺, and Cs⁺ electrolyte solutions.</em>
            <strong>Journal of Colloid and Interface Science</strong>, 83(2), 531–546.
          </li>
          <li>
            Stumm, W., Morgan, J.J. (1996).
            <em>Aquatic Chemistry: Chemical Equilibria and Rates in Natural Waters</em> (3rd ed.).
            Wiley. — 表面络合理论、2-pK 模型及表面酸碱反应的标准参考。
          </li>
          <li>
            Davis, J.A., James, R.O., Leckie, J.O. (1978).
            <em>Surface ionization and complexation at the oxide/water interface.</em>
            <strong>Journal of Colloid and Interface Science</strong>, 63(3), 480–499. — 氧化物表面 2-pK 模型的奠基性工作。
          </li>
          <li>
            Hiemstra, T., Van Riemsdijk, W.H. (1996).
            <em>A surface structural approach to ion adsorption: The charge distribution (CD) model.</em>
            <strong>Journal of Colloid and Interface Science</strong>, 179(2), 488–508.
          </li>
          <li>
            Lyklema, J. (1995).
            <em>Fundamentals of Interface and Colloid Science, Vol. II: Solid-Liquid Interfaces.</em>
            Academic Press. — 表面电化学与双电层理论的系统论述。
          </li>
          <li>
            Sposito, G. (2008).
            <em>The Chemistry of Soils</em> (2nd ed.).
            Oxford University Press. — 黏土矿物表面电荷（永久 + 可变）的经典教材。
          </li>
          <li>
            Derjaguin, B.V. (1934).
            <em>Untersuchungen über die Reibung und Adhäsion, IV.</em>
            <strong>Kolloid-Zeitschrift</strong>, 69(2), 155–164. — Derjaguin 近似法的原始文献，将平面间作用力转换为曲面间作用力。
          </li>
          <li>
            Fuchs, N. (1934).
            <em>Über die Stabilität und Aufladung der Aerosole.</em>
            <strong>Zeitschrift für Physik</strong>, 89, 736–743. — 胶体稳定性 Fuchs 稳定性比理论的基础工作。
          </li>
          <li>
            Reerink, H., Overbeek, J.T.G. (1954).
            <em>The rate of coagulation as a measure of the stability of silver iodide sols.</em>
            <strong>Discussions of the Faraday Society</strong>, 18, 74–84. — 稳定性比 W 与 CCC 的经典实验与理论分析。
          </li>
          <li>
            Israelachvili, J.N., Pashley, R.M. (1982).
            <em>The hydrophobic interaction is long range, decaying exponentially with distance.</em>
            <strong>Nature</strong>, 300, 341–342. — 疏水作用力长程衰减特性的首次实验观测。
          </li>
          <li>
            van Oss, C.J., Good, R.J., Chaudhury, M.K. (1988).
            <em>Additive and nonadditive surface tension components and the interpretation of contact angles.</em>
            <strong>Langmuir</strong>, 4(4), 884–891. — Lewis 酸碱作用理论与接触角方法。
          </li>
          <li>
            van Oss, C.J. (2006).
            <em>Interfacial Forces in Aqueous Media</em> (2nd ed.).
            CRC Press. — 疏水力和 Lewis 酸碱力的系统理论框架。
          </li>
          <li>
            Hayes, K.F., Leckie, J.O. (1987).
            <em>Modeling ionic strength effects on cation adsorption at hydrous oxide/solution interfaces.</em>
            <strong>Journal of Colloid and Interface Science</strong>, 115(2), 564–572. — TLM 模型在金属离子吸附中的经典应用。
          </li>
          <li>
            Dzombak, D.A., Morel, F.M.M. (1990).
            <em>Surface Complexation Modeling: Hydrous Ferric Oxide.</em>
            Wiley. — 表面络合模型参数拟合的标准参考书。
          </li>
          <li>
            Nelder, J.A., Mead, R. (1965).
            <em>A simplex method for function minimization.</em>
            <strong>The Computer Journal</strong>, 7(4), 308–313. — Nelder-Mead 单纯形优化算法的原始文献。
          </li>
          <li>
            Goldberg, S., Criscenti, L.J., Turner, D.R., Davis, J.A., Cantrell, T.J. (2007).
            <em>Adsorption–desorption processes in subsurface reactive transport modeling.</em>
            <strong>Vadose Zone Journal</strong>, 6(3), 406–435. — 不同 SCM 模型（DLM, CCM, TLM）的系统比较。
          </li>
          <li>
            Sahai, N., Sverjensky, D.A. (1997).
            <em>Evaluation of internally consistent parameters for the triple-layer model from the molecular structure of the oxide/water interface.</em>
            <strong>Geochimica et Cosmochimica Acta</strong>, 61(14), 2827–2842. — TLM 内层/外层电容的理论估算。
          </li>
          <li>
            Stumm, W., Huang, C.P., Jenkins, S.R. (1970).
            <em>Specific chemical interaction affecting the stability of dispersed systems.</em>
            <strong>Croatia Chemica Acta</strong>, 42, 223–245. — 表面络合概念在胶体稳定性中的应用。
          </li>
          <li>
            Christenson, H.K., Claesson, P.M. (2001).
            <em>Direct measurements of the force between hydrophobic surfaces in water.</em>
            <strong>Advances in Colloid and Interface Science</strong>, 91, 391–436. — 疏水作用力测量与机理的综述。
          </li>
          <li>
            Hogg, R., Healy, T.W., Fuerstenau, D.W. (1966).
            <em>Mutual coagulation of colloidal dispersions.</em>
            <strong>Transactions of the Faraday Society</strong>, 62, 1638–1651. — 异质球体间 EDL 作用的经典解。
          </li>
        </ol>
      </section>
    </div>
  </div>
</template>
