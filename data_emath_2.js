/* 电工里的数学 · 蒸馏内容（第4-6章）
   来源：D:\Desktop\电工数学原稿\电工数学讲义（上）.doc（第4章行列式与矩阵、第5章微分法）与（下）.doc（第6章积分法） */
(window.GAOSHU_EMATH_CHAPTERS = window.GAOSHU_EMATH_CHAPTERS || []).push(
{
  id: 'ch4', no: '04', title: '行列式与矩阵', sub: '第4章 · 行列式与矩阵',
  desc: '解多网孔电路的方程组时，行列式和矩阵是最省力的工具。',
  points: [
    {
      id: '4-1', title: '矩阵与行列式的定义', desc: '数表与它算出来的那个数',
      tags: ['concept', 'formula'], mathWhere: '高数第4章 · 矩阵与行列式',
      qids: [],
      problem: { text: '电路中有两个网孔方程：$2I_1+3I_2=5$，$I_1+4I_2=3$。能不能不一个个消元，直接“写出来算”？', given: '方程组系数可排成数表' },
      reverse: { electric: '多网孔电路的方程组系数有规律，适合批量求解。', math: '矩阵是有序数表（只做运算不直接得数）；行列式是一个算出来的数值。' },
      concept: {
        html: '<p><b>矩阵</b>是把数排成 $m$ 行 $n$ 列的矩形阵列，常用大写字母表示，如 $\\begin{pmatrix}2&3\\\\1&4\\end{pmatrix}$。矩阵本身是一个“表”，没有数值大小；它代表一种变换或方程组的系数。</p><p><b>行列式</b>是方阵对应算出来的一个数。二阶行列式 $\\begin{vmatrix}a&b\\\\c&d\\end{vmatrix}=ad-bc$（主对角线乘积减副对角线乘积）。只有行数等于列数时才有行列式；$n$ 阶行列式展开后是一个数，这是它和矩阵最根本的区别。</p>',
        fig: '<svg viewBox="0 0 320 120" role="img" aria-label="矩阵与行列式"><rect x="18" y="20" width="130" height="80" rx="10" fill="#eef8f4" stroke="#cfe7de"/><text x="83" y="52" font-size="13" text-anchor="middle" fill="#1b8183">矩阵 A</text><text x="83" y="76" font-size="12" text-anchor="middle" fill="#4b6a61">一个数表（无值）</text><rect x="172" y="20" width="130" height="80" rx="10" fill="#fdf7e6" stroke="#f0e2b8"/><text x="237" y="52" font-size="13" text-anchor="middle" fill="#8a6a2a">行列式 |A|</text><text x="237" y="76" font-size="12" text-anchor="middle" fill="#5e4a14">ad − bc（一个数）</text></svg>'
      },
      formulas: [
        { name: '二阶行列式', math: '$\\begin{vmatrix}a&b\\\\c&d\\end{vmatrix}=ad-bc$', cond: '主对角线乘积 − 副对角线乘积' },
        { name: '矩阵', math: '$A=\\begin{pmatrix}a_{11}&\\cdots&a_{1n}\\\\\\vdots&&\\vdots\\\\a_{m1}&\\cdots&a_{mn}\\end{pmatrix}$', cond: '$m\\times n$ 阶数表，可非方阵' }
      ],
      example: { title: '计算 $\\begin{vmatrix}2&3\\\\1&4\\end{vmatrix}$', steps: ['主对角线：$2\\times4=8$。', '副对角线：$3\\times1=3$。', '相减：$8-3=5$。'], answer: '行列式的值为 5' },
      mistakes: [
        { text: '把矩阵当行列式，给它“算出一个数”，或反过来把行列式写成一堆方括号。', source: '同学常见问题' },
        { text: '对 3 阶以上行列式也套对角线法则（只对 2、3 阶有效）。', source: '讲义第4章 · 行列式定义' }
      ]
    },
    {
      id: '4-2', title: '子式、余子式与按行展开', desc: '把高阶行列式拆成低阶来算',
      tags: ['concept', 'formula'], mathWhere: '高数第4章 · 子行列式和余子式',
      qids: [],
      problem: { text: '3 阶行列式怎么算？为什么按某一行展开能化成一串 2 阶行列式？', given: '$A=\\begin{vmatrix}a_{11}&a_{12}&a_{13}\\\\a_{21}&a_{22}&a_{23}\\\\a_{31}&a_{32}&a_{33}\\end{vmatrix}$' },
      reverse: { electric: '三网孔电路对应的就是 3 阶行列式。', math: '划去某元素所在行和列，余下的行列式是余子式；带符号后是代数余子式；按行/列展开。' },
      concept: {
        html: '<p>在 $n$ 阶行列式中，划去元素 $a_{ij}$ 所在的第 $i$ 行和第 $j$ 列，剩下的 $(n-1)$ 阶行列式叫它的<b>余子式</b> $M_{ij}$，带上符号 $(-1)^{i+j}$ 后叫<b>代数余子式</b> $A_{ij}=(-1)^{i+j}M_{ij}$。</p><p><b>按某一行（列）展开</b>：$D=\\sum_j a_{ij}A_{ij}$。选哪一行都行；如果有某行（列）含 0 多，就按那一行展开，计算量最小。这就是行列式“降阶”的办法，也是第4章解方程组的理论基础。</p>',
        fig: '<svg viewBox="0 0 300 130" role="img" aria-label="按行展开"><text x="20" y="40" font-size="16" fill="#1b8183">| a11 a12 a13 |</text><text x="20" y="64" font-size="16" fill="#6a847c">| a21 a22 a23 |</text><text x="20" y="88" font-size="16" fill="#6a847c">| a31 a32 a33 |</text><rect x="132" y="22" width="28" height="30" fill="#c5692a" opacity="0.25"/><text x="200" y="52" font-size="12" fill="#8a6a2a">按第一行展开→</text><text x="200" y="76" font-size="12" fill="#8a6a2a">3 个 2 阶行列式</text></svg>'
      },
      formulas: [
        { name: '代数余子式', math: '$A_{ij}=(-1)^{i+j}M_{ij}$', cond: '$M_{ij}$ 为划去第 $i$ 行第 $j$ 列后的余子式' },
        { name: '按第 $i$ 行展开', math: '$D=\\sum_{j=1}^{n}a_{ij}A_{ij}$', cond: '按列展开同理' }
      ],
      example: { title: '展开 $\\begin{vmatrix}2&3&1\\\\0&4&2\\\\1&0&3\\end{vmatrix}$', steps: ['选第二行（有一个 0）：$D=0\\cdot A_{21}+4\\cdot A_{22}+2\\cdot A_{23}$。', '$A_{22}=(-1)^{2+2}\\begin{vmatrix}2&1\\\\1&3\\end{vmatrix}=6-1=5$，$A_{23}=(-1)^{2+3}\\begin{vmatrix}2&3\\\\1&0\\end{vmatrix}=-(0-3)=3$。', '$D=4\\times5+2\\times3=20+6=26$。'], answer: '$D=26$' },
      mistakes: [
        { text: '忘记乘 $(-1)^{i+j}$ 的符号，代数余子式与余子式混用。', source: '同学常见问题' },
        { text: '划去行列时划错位置，把余子式取成了别的行列式。', source: '讲义第4章 · 行列式的展开' }
      ]
    },
    {
      id: '4-3', title: '格拉姆（克莱姆）法则', desc: '用行列式直接写出方程组的解',
      tags: ['formula', 'example'], mathWhere: '高数第4章 · 联立一次方程式的解法',
      qids: [],
      problem: { text: '两个网孔的电流方程：$2I_1+3I_2=5$，$I_1+4I_2=3$。怎么用行列式求 $I_1$、$I_2$？', given: '方程组 $\\begin{cases}2I_1+3I_2=5\\\\I_1+4I_2=3\\end{cases}$' },
      reverse: { electric: '网孔电流法列出的线性方程组正好能用克莱姆法则求解。', math: '$n$ 个方程 $n$ 个未知数，系数行列式 $D\\ne0$ 时 $x_i=D_i/D$。' },
      concept: {
        html: '<p><b>克莱姆法则</b>（讲义称格拉姆方法）：若线性方程组 $A\\mathbf x=\\mathbf b$ 的系数行列式 $D\\ne0$，则解唯一，且 $x_i=\\dfrac{D_i}{D}$，其中 $D_i$ 是把 $D$ 的第 $i$ 列换成常数项列后得到的行列式。</p><p>使用前提是：方程个数 = 未知数个数，且系数行列式不为 0。若 $D=0$，方程组可能无解或有无穷多解，不能直接用这个公式。电路分析中，这对应“回路方程是否独立”的问题。</p>',
        fig: '<svg viewBox="0 0 320 110" role="img" aria-label="克莱姆法则"><rect x="16" y="24" width="88" height="56" rx="8" fill="#eef8f4" stroke="#cfe7de"/><text x="60" y="48" font-size="12" text-anchor="middle" fill="#1b8183">D</text><text x="60" y="68" font-size="11" text-anchor="middle" fill="#4b6a61">系数行列式</text><rect x="116" y="24" width="88" height="56" rx="8" fill="#fdf7e6" stroke="#f0e2b8"/><text x="160" y="48" font-size="12" text-anchor="middle" fill="#8a6a2a">D₁</text><text x="160" y="68" font-size="11" text-anchor="middle" fill="#5e4a14">第 1 列换常数</text><text x="222" y="56" font-size="16" fill="#1b8183">x₁ = D₁/D</text></svg>'
      },
      formulas: [
        { name: '克莱姆法则', math: '$x_i=\\dfrac{D_i}{D}\\quad(i=1,2,\\dots,n)$', cond: '$D\\ne0$，$D_i$ 为第 $i$ 列换成常数项' },
        { name: '适用条件', math: '$n\\text{ 个方程},\\;n\\text{ 个未知数},\\;D\\ne0$', cond: '否则不能直接用' }
      ],
      example: { title: '解 $\\begin{cases}2I_1+3I_2=5\\\\I_1+4I_2=3\\end{cases}$', steps: ['$D=\\begin{vmatrix}2&3\\\\1&4\\end{vmatrix}=8-3=5$。', '$D_1=\\begin{vmatrix}5&3\\\\3&4\\end{vmatrix}=20-9=11$，$D_2=\\begin{vmatrix}2&5\\\\1&3\\end{vmatrix}=6-5=1$。', '$I_1=D_1/D=11/5=2.2\\,\\text{A}$，$I_2=D_2/D=1/5=0.2\\,\\text{A}$。'], answer: '$I_1=2.2\\,\\text{A}$，$I_2=0.2\\,\\text{A}$（代回原方程检验：$2\\times2.2+3\\times0.2=5$ ✓）' },
      mistakes: [
        { text: '忘记检查 $D\\ne0$，或用了不独立的方程导致误解。', source: '同学常见问题' },
        { text: '把 $D_i$ 换成“第 $i$ 行”而不是“第 $i$ 列”。', source: '讲义第4章 · 格拉姆方法' }
      ]
    },
    {
      id: '4-4', title: '矩阵运算与方程组矩阵表示', desc: '把联立方程写成 $AX=B$，一套运算法则搞定',
      tags: ['concept', 'formula'], mathWhere: '高数第4章 · 矩阵的计算',
      qids: [],
      problem: { text: '方程组 $\\begin{cases}2I_1+3I_2=5\\\\I_1+4I_2=3\\end{cases}$ 怎么用矩阵简写？矩阵的加、乘、逆分别是什么意思？', given: '$A$ 为系数矩阵，$X$ 为未知数向量，$B$ 为常数向量' },
      reverse: { electric: '节点电压法、网孔电流法都能写成 $AY=B$ 的标准形式。', math: '矩阵乘法“行乘列”；矩阵加法对应元素相加；逆矩阵 $A^{-1}$ 满足 $A^{-1}A=E$。' },
      concept: {
        html: '<p>矩阵运算的基本法则：<b>加法</b>要求同型，对应元素相加；<b>数乘</b>把每个元素乘常数；<b>乘法</b>要求左边列数等于右边行数，结果第 $(i,j)$ 元是左矩阵第 $i$ 行与右矩阵第 $j$ 列的对应元素乘积之和（“行乘列”）。注意矩阵乘法一般<b>不满足交换律</b>。</p><p>方程组可写成 $A\\mathbf x=\\mathbf b$。如果 $A$ 可逆，两边左乘 $A^{-1}$ 得 $\\mathbf x=A^{-1}\\mathbf b$。矩阵的逆满足 $A^{-1}A=AA^{-1}=E$（$E$ 为单位矩阵）。这和第4.3的克莱姆法则是一回事的不同写法。</p>',
        fig: '<svg viewBox="0 0 320 110" role="img" aria-label="矩阵乘法"><rect x="16" y="30" width="80" height="48" rx="8" fill="#eef8f4" stroke="#cfe7de"/><text x="56" y="58" font-size="12" text-anchor="middle" fill="#1b8183">A（m×n）</text><rect x="106" y="30" width="80" height="48" rx="8" fill="#fdf7e6" stroke="#f0e2b8"/><text x="146" y="58" font-size="12" text-anchor="middle" fill="#8a6a2a">X（n×1）</text><rect x="196" y="30" width="80" height="48" rx="8" fill="#f6fbf9" stroke="#cfe3dc"/><text x="236" y="58" font-size="12" text-anchor="middle" fill="#1b8183">B（m×1）</text><text x="96" y="58" font-size="14" fill="#7aa69c">·</text><text x="186" y="58" font-size="14" fill="#7aa69c">=</text></svg>'
      },
      formulas: [
        { name: '矩阵乘法', math: '$(AB)_{ij}=\\sum_{k}a_{ik}b_{kj}$', cond: '左列数 = 右行数' },
        { name: '方程组的矩阵形式', math: '$A\\mathbf x=\\mathbf b,\\quad \\mathbf x=A^{-1}\\mathbf b$', cond: '需 $A$ 可逆（$|A|\\ne0$）' }
      ],
      example: { title: '写出上面的方程组对应的矩阵', steps: ['$A=\\begin{pmatrix}2&3\\\\1&4\\end{pmatrix}$，$\\mathbf x=\\begin{pmatrix}I_1\\\\I_2\\end{pmatrix}$，$\\mathbf b=\\begin{pmatrix}5\\\\3\\end{pmatrix}$。', '验证第一行：$2I_1+3I_2=5$，与方程一致。', '若 $A$ 可逆，解 $\\mathbf x=A^{-1}\\mathbf b$。'], answer: '$\\begin{pmatrix}2&3\\\\1&4\\end{pmatrix}\\begin{pmatrix}I_1\\\\I_2\\end{pmatrix}=\\begin{pmatrix}5\\\\3\\end{pmatrix}$' },
      mistakes: [
        { text: '矩阵相乘时把“行乘列”写成“对应元素相乘”。', source: '同学常见问题' },
        { text: '认为 $AB=BA$，或者把 $A^{-1}$ 当成每个元素取倒数。', source: '讲义第4章 · 矩阵的计算' }
      ]
    }
  ]
},
{
  id: 'ch5', no: '05', title: '微分法', sub: '第5章 · 微分法',
  desc: '求瞬时变化率：电流的变化率、电感的电压、曲线的切线——都靠导数。',
  points: [
    {
      id: '5-1', title: '函数的极限与连续', desc: '趋于某点时函数值趋近谁；极限的四则运算',
      tags: ['concept', 'formula'], mathWhere: '高数第5章 · 函数的极限',
      qids: ['左右极限与极限', '极限概念', '重要极限'],
      problem: { text: '当 $t$ 无限接近 0 时，充电电流 $i(t)=2e^{-t}$ 趋近于多少？为什么可以直接代入？', given: '$i(t)=2e^{-t}$，考察 $t\\to0$ 时的情况' },
      reverse: { electric: '电路中的稳态值就是某个极限：$t\\to\\infty$ 后的电流。', math: '极限是“无限接近时函数的趋向值”，四则运算法则和连续性保证直接代入。' },
      concept: {
        html: '<p><b>极限</b>描述的是当自变量无限接近某点时，函数值无限接近的那个数。记作 $\\lim_{x\\to a}f(x)=A$。注意极限与函数在 $a$ 点是否取到无关，它只看“靠近的过程”。</p><p>极限有四则运算：和、差、积、商的极限等于极限的和、差、积、商（分母极限不为 0）。基本初等函数在定义区间内连续，所以求极限时能直接代入的就直接代入。若出现 $\\dfrac00$、$\\dfrac{\\infty}{\\infty}$ 等未定式，再用等价无穷小、洛必达法则等手段处理。</p>',
        fig: '<svg viewBox="0 0 300 120" role="img" aria-label="极限趋近"><line x1="20" y1="90" x2="280" y2="90" stroke="#7aa69c"/><line x1="40" y1="15" x2="40" y2="105" stroke="#7aa69c"/><path d="M50 70 C100 70 120 40 150 40" fill="none" stroke="#1b8183" stroke-width="3"/><circle cx="150" cy="40" r="4" fill="none" stroke="#c5692a" stroke-width="2"/><line x1="150" y1="40" x2="150" y2="90" stroke="#c5692a" stroke-dasharray="3 3"/><text x="154" y="38" font-size="11" fill="#c5692a">A</text><text x="146" y="106" font-size="11" fill="#6a847c">a</text></svg>'
      },
      formulas: [
        { name: '极限四则运算', math: '$\\lim(f\\pm g)=\\lim f\\pm\\lim g,\\quad \\lim(fg)=\\lim f\\cdot\\lim g$', cond: '各自极限存在' },
        { name: '商的极限', math: '$\\lim\\dfrac{f}{g}=\\dfrac{\\lim f}{\\lim g}$', cond: '$\\lim g\\ne0$' }
      ],
      example: { title: '求 $\\lim_{t\\to0}2e^{-t}$ 与 $\\lim_{t\\to\\infty}2e^{-t}$', steps: ['$e^{-t}$ 在 $t=0$ 处连续，直接代入：$2e^{0}=2$。', '$t\\to\\infty$ 时 $-t\\to-\\infty$，$e^{-t}\\to0$，所以极限为 0。', '含义：充电刚开始 $t=0$ 时电流为 2 A，稳定后 $t\\to\\infty$ 电流为 0（断开直流的电感视为短路，实际看电路）。'], answer: '$t\\to0$ 时极限为 2；$t\\to\\infty$ 时极限为 0' },
      mistakes: [
        { text: '遇到 $\\dfrac00$ 时仍直接代入得“0/0”，不会判断未定式。', source: '同学常见问题' },
        { text: '把 $\\lim_{x\\to a}f(x)$ 误当成 $f(a)$，忘了极限只看靠近过程。', source: '讲义第5章 · 函数的极限' }
      ]
    },
    {
      id: '5-2', title: '导数概念与平均变化率', desc: '从“平均变化率”到“瞬时变化率”，就是求差商的极限',
      tags: ['concept', 'formula'], mathWhere: '高数第5章 · 微分系数和导函数',
      qids: ['导数定义', '平均变化率', '差商几何意义', '导数几何意义'],
      problem: { text: '（同学“廖鹏超”的问题）一阶 RL 电路中电流按 $i(t)=I_0e^{-t/\\tau}$ 衰减，怎么算电感两端的电压 $u_L=L\\dfrac{di}{dt}$？', given: '电感电压等于电流变化率乘电感；$\\tau=RC$ 或 $L/R$ 为时间常数' },
      reverse: { electric: '电感电压正比于电流的瞬时变化率，不是电流本身的大小。', math: '平均变化率 $\\dfrac{\\Delta y}{\\Delta x}$ 取极限得导数 $f\'(x)=\\lim_{\\Delta x\\to0}\\dfrac{f(x+\\Delta x)-f(x)}{\\Delta x}$。' },
      concept: {
        html: '<p><b>平均变化率</b> $\\dfrac{\\Delta y}{\\Delta x}=\\dfrac{f(x_2)-f(x_1)}{x_2-x_1}$ 表示一段区间上的平均变化快慢；让区间长度 $\\Delta x\\to0$，就得到该点的<b>瞬时变化率</b>，即导数 $f\'(x)$。</p><p>导数的几何意义是曲线在该点切线的斜率；物理意义是“变化率”（速度、电流变化率、感应电动势）。电容电流 $i_C=C\\dfrac{du}{dt}$、电感电压 $u_L=L\\dfrac{di}{dt}$ 都是导数的应用。可导必连续，连续不一定可导（尖点处不可导）。</p>',
        fig: '<svg viewBox="0 0 300 130" role="img" aria-label="导数切线"><line x1="20" y1="100" x2="280" y2="100" stroke="#7aa69c"/><line x1="40" y1="15" x2="40" y2="112" stroke="#7aa69c"/><path d="M50 85 C100 85 140 30 240 30" fill="none" stroke="#1b8183" stroke-width="3"/><line x1="80" y1="95" x2="210" y2="35" stroke="#c5692a" stroke-width="2" stroke-dasharray="5 3"/><text x="212" y="32" font-size="11" fill="#c5692a">切线斜率 = f′(x)</text></svg>'
      },
      formulas: [
        { name: '导数定义', math: '$f\'(x)=\\lim_{\\Delta x\\to0}\\dfrac{f(x+\\Delta x)-f(x)}{\\Delta x}$', cond: '极限存在才可导' },
        { name: '平均变化率', math: '$\\dfrac{\\Delta y}{\\Delta x}=\\dfrac{f(x+\\Delta x)-f(x)}{\\Delta x}$', cond: '几何上是割线斜率' }
      ],
      example: { title: '求 $i(t)=I_0e^{-t/\\tau}$ 的导数', steps: ['把 $i= I_0e^{-t/\\tau}$ 看成复合函数：外层 $e^u$，内层 $u=-t/\\tau$。', "$\\dfrac{di}{dt}=I_0e^{-t/\\tau}\\cdot\\left(-\\dfrac1\\tau\\right)=-\\dfrac{I_0}{\\tau}e^{-t/\\tau}$。", '所以电感电压 $u_L=L\\dfrac{di}{dt}=-\\dfrac{LI_0}{\\tau}e^{-t/\\tau}$，负号表示阻碍电流减小。'], answer: "$i'(t)=-\\dfrac{I_0}{\\tau}e^{-t/\\tau}$；$u_L=L\\dfrac{di}{dt}$" },
      mistakes: [
        { text: '求导忘记内层 $u=-(t/\\tau)$ 的系数 $-1/\\tau$。', source: '同学“廖鹏超”提问（暂态 e 的运算）' },
        { text: '把瞬时变化率与平均变化率混为一谈，认为电流大的时候变化率一定大。', source: '讲义第5章 · 微分的概念' }
      ]
    },
    {
      id: '5-3', title: '求导法则与初等函数公式', desc: '和差积商、复合、反函数、参数方程',
      tags: ['formula', 'example'], mathWhere: '高数第5章 · 导函数的公式',
      qids: ['基本求导公式的辨析', '复合函数求导法则', '导数计算-复合函数'],
      problem: { text: '$y=\\sin(\\omega t+\\varphi)$ 和 $y=\\dfrac{u}{v}$ 怎么求导？哪些情况必须用复合函数法则？', given: '常用运算法则与基本求导公式表' },
      reverse: { electric: '交流电、暂态过程的导数都要套链式法则。', math: '$(uv)\'=u\'v+uv\'$、$\\left(\\dfrac uv\\right)\'=\\dfrac{u\'v-uv\'}{v^2}$、$[f(g(x))]\'=f\'(g(x))g\'(x)$。' },
      concept: {
        html: '<p><b>四则法则</b>：$(cu)\'=cu\'$，$(u\\pm v)\'=u\'\\pm v\'$，$(uv)\'=u\'v+uv\'$，$\\left(\\dfrac uv\\right)\'=\\dfrac{u\'v-uv\'}{v^2}$（$v\\ne0$）。乘积法则最容易漏项，商的法则分子顺序不能颠倒。</p><p><b>复合函数求导（链式法则）</b>：$[f(g(x))]\'=f\'(g(x))\\cdot g\'(x)$。口诀“由外到内，逐层求导，再相乘”。例如 $\\sin(\\omega t+\\varphi)$ 的导数是 $\\omega\\cos(\\omega t+\\varphi)$，别忘了内层的 $\\omega$。此外还有反函数求导、参数方程 $\\dfrac{dy}{dx}=\\dfrac{y\'(t)}{x\'(t)}$。</p>',
        fig: '<svg viewBox="0 0 320 110" role="img" aria-label="链式法则"><rect x="14" y="26" width="86" height="52" rx="8" fill="#eef8f4" stroke="#cfe7de"/><text x="57" y="50" font-size="12" text-anchor="middle" fill="#1b8183">f(g(x))</text><text x="57" y="68" font-size="11" text-anchor="middle" fill="#4b6a61">复合函数</text><text x="112" y="58" font-size="18" fill="#7aa69c">→</text><rect x="134" y="26" width="80" height="52" rx="8" fill="#fdf7e6" stroke="#f0e2b8"/><text x="174" y="50" font-size="12" text-anchor="middle" fill="#8a6a2a">f′(g(x))</text><text x="174" y="68" font-size="11" text-anchor="middle" fill="#5e4a14">外层导数</text><text x="226" y="58" font-size="18" fill="#7aa69c">×</text><rect x="242" y="26" width="66" height="52" rx="8" fill="#eef8f4" stroke="#cfe7de"/><text x="275" y="50" font-size="12" text-anchor="middle" fill="#1b8183">g′(x)</text><text x="275" y="68" font-size="11" text-anchor="middle" fill="#4b6a61">内层导数</text></svg>'
      },
      formulas: [
        { name: '四则求导', math: '$(uv)\'=u\'v+uv\',\\quad \\left(\\dfrac uv\\right)\'=\\dfrac{u\'v-uv\'}{v^2}$', cond: '$v\\ne0$' },
        { name: '复合函数与参数方程', math: '$[f(g(x))]\'=f\'(g(x))\\,g\'(x),\\quad \\dfrac{dy}{dx}=\\dfrac{y\'(t)}{x\'(t)}$', cond: '参数方程中 $x\'(t)\\ne0$' }
      ],
      example: { title: '求 $u=U_m\\sin(\\omega t+\\varphi)$ 的导数', steps: ['外层：$(\\sin v)\'=\\cos v$。', '内层：$v=\\omega t+\\varphi$，导数为 $\\omega$。', '链式法则：$\\dfrac{du}{dt}=U_m\\cos(\\omega t+\\varphi)\\cdot\\omega=\\omega U_m\\cos(\\omega t+\\varphi)$。'], answer: "$u'(t)=\\omega U_m\\cos(\\omega t+\\varphi)$" },
      mistakes: [
        { text: '复合函数求导漏乘内层导数（如把 $(\\sin\\omega t)\'$ 写成 $\\cos\\omega t$）。', source: '同学常见问题' },
        { text: '商的求导法则写成 $\\dfrac{u\'v-uv\'}{v^2}$ 的相反顺序或忘记平方分母。', source: '讲义第5章 · 导函数公式' }
      ]
    },
    {
      id: '5-4', title: '泰勒展开与微分近似', desc: '用多项式逼近函数，小变化时用 $dy=f\'(x)dx$ 估算',
      tags: ['formula', 'example'], mathWhere: '高数第5章 · 泰勒展开', 
      qids: ['麦克劳林展开式', '麦克劳林级数系数', '微分近似计算'],
      problem: { text: '为什么微小信号时可以把 $\\sin\\theta\\approx\\theta$、$e^x\\approx1+x$ 直接代？小变化量估算怎么做？', given: '$x$ 很小时的高阶项可忽略' },
      reverse: { electric: '小信号线性化、线性近似就是取一阶泰勒展开。', math: '泰勒/麦克劳林展开：$f(x)\\approx f(0)+f\'(0)x+\\dfrac{f\'\'(0)}{2!}x^2+\\cdots$；微分 $dy=f\'(x)dx$。' },
      concept: {
        html: '<p><b>泰勒展开</b>把函数在一点附近写成无穷多项式；在 $x=0$ 处展开叫<b>麦克劳林展开</b>：$f(x)=f(0)+f\'(0)x+\\dfrac{f\'\'(0)}{2!}x^2+\\cdots$。当 $|x|$ 很小时，只取前一两项就能得到很好的近似。</p><p><b>微分</b> $dy=f\'(x)dx$ 表示自变量有微小变化 $dx$ 时，函数值的线性近似变化量。工程上用它算“变化多少”，比如温度漂移、电阻误差对电流的影响。微分的条件是函数可导；$dy$ 与 $\\Delta y$ 相差的是高阶无穷小。</p>',
        fig: '<svg viewBox="0 0 320 120" role="img" aria-label="线性近似"><line x1="20" y1="95" x2="300" y2="95" stroke="#7aa69c"/><line x1="40" y1="15" x2="40" y2="105" stroke="#7aa69c"/><path d="M60 85 C120 85 150 30 240 30" fill="none" stroke="#1b8183" stroke-width="3"/><line x1="60" y1="85" x2="240" y2="35" stroke="#c5692a" stroke-width="2" stroke-dasharray="5 3"/><text x="245" y="26" font-size="11" fill="#1b8183">f(x)</text><text x="245" y="48" font-size="11" fill="#c5692a">切线近似</text></svg>'
      },
      formulas: [
        { name: '麦克劳林展开（取前两项）', math: '$f(x)\\approx f(0)+f\'(0)x$', cond: '$x$ 很小、$f$ 在 0 附近可导' },
        { name: '微分近似', math: '$\\Delta y\\approx dy=f\'(x)\\,\\Delta x$', cond: '$\\Delta x$ 很小时' }
      ],
      example: { title: '用微分估算 $\\sin30.01^\\circ$ 与 $\\sqrt{1.02}$', steps: ['$30.01^\\circ$ 与 $30^\\circ$ 只差 $\\Delta x=\\dfrac{0.01\\pi}{180}\\approx0.000175\\,\\text{rad}$。', '$f(x)=\\sin x$，$f\'(30^\\circ)=\\cos30^\\circ=\\dfrac{\\sqrt3}{2}\\approx0.866$；$\\Delta y\\approx0.866\\times0.000175\\approx0.000151$；$\\sin30^\\circ=0.5$，近似 $0.500151$。', '$\\sqrt{1.02}$：取 $f(x)=\\sqrt x$，$x=1$，$\\Delta x=0.02$，$f\'(1)=\\dfrac12$，$\\Delta y\\approx0.01$，得 $1.01$（实际 $1.00995$）。'], answer: '$\\sin30.01^\\circ\\approx0.50015$；$\\sqrt{1.02}\\approx1.01$' },
      mistakes: [
        { text: '把角度直接当弧度代入，或者展开项取太多导致计算繁琐。', source: '同学常见问题' },
        { text: '把 $dy$ 与 $\\Delta y$ 当成完全相等，忽略它们相差高阶无穷小。', source: '讲义第5章 · 微分近似' }
      ]
    },
    {
      id: '5-5', title: '单调性、极值与偏导数', desc: '导数看增减与极值；多元函数求偏导',
      tags: ['concept', 'example'], mathWhere: '高数第5章 · 函数的极值、二元函数偏微分',
      qids: ['单调区间', '极值判定', '闭区间最值'],
      problem: { text: '已知功率 $P(R)=I^2R=\\dfrac{U^2R}{(R+r)^2}$，负载电阻 $R$ 取多大时功率最大？为什么用求导找极值？', given: '电源电压 $U$、内阻 $r$ 固定，$R>0$ 可调' },
      reverse: { electric: '最大功率传输条件就是 $P(R)$ 对 $R$ 的极值条件。', math: '求导 $P\'(R)=0$ 找极值点；一阶导数判增减、二阶导数判凹凸；多元函数对某一变量求偏导（其余当常数）。' },
      concept: {
        html: '<p><b>单调性</b>：$f\'(x)>0$ 函数递增，$f\'(x)<0$ 函数递减，$f\'(x)=0$ 的点是驻点。<b>极值点</b>必在驻点或不可导点中；用一阶导数左右变号或二阶导数符号判断极大/极小。闭区间上的最值：比较驻点、端点和不可导点的函数值。</p><p><b>偏导数</b>：多元函数 $z=f(x,y)$，求 $\\dfrac{\\partial z}{\\partial x}$ 时把 $y$ 当常数。电工里的二元函数（如两个变量决定损耗）用偏导数分析“某一变量单独变化”的影响。</p>',
        fig: '<svg viewBox="0 0 320 120" role="img" aria-label="极值示意"><line x1="20" y1="90" x2="300" y2="90" stroke="#7aa69c"/><line x1="40" y1="15" x2="40" y2="105" stroke="#7aa69c"/><path d="M50 85 C100 85 120 30 150 30 C180 30 200 85 260 85" fill="none" stroke="#1b8183" stroke-width="3"/><line x1="150" y1="30" x2="150" y2="90" stroke="#c5692a" stroke-dasharray="3 3"/><text x="140" y="24" font-size="11" fill="#c5692a">驻点 f′(x)=0</text></svg>'
      },
      formulas: [
        { name: '极值必要条件', math: '$f\'(x_0)=0$ 或导数不存在', cond: '求极值先找候选点' },
        { name: '最大功率传输', math: '$P(R)=\\dfrac{U^2R}{(R+r)^2},\\quad P\'(R)=0\\Rightarrow R=r$', cond: '$R>0$，此时最大功率 $\\dfrac{U^2}{4r}$' }
      ],
      example: { title: '求 $P(R)=\\dfrac{U^2R}{(R+r)^2}$ 的最大值点', steps: ['把 $U^2$ 当常数，对 $R$ 求导：$P\'(R)=U^2\\dfrac{(R+r)^2-R\\cdot2(R+r)}{(R+r)^4}=U^2\\dfrac{r-R}{(R+r)^3}$。', '令 $P\'=0$ 得 $R=r$（$R>0$）。', '检验：$R<r$ 时 $P\'>0$，$R>r$ 时 $P\'<0$，故 $R=r$ 是极大值点，也是最大值点。'], answer: '$R=r$ 时输出功率最大，$P_{\\max}=\\dfrac{U^2}{4r}$' },
      mistakes: [
        { text: '只令 $f\'=0$ 就断定是极值，不检查两侧导数是否变号。', source: '同学常见问题' },
        { text: '求偏导时把另一个变量也一起求导（未当常数处理）。', source: '讲义第5章 · 二元函数偏微分' }
      ]
    }
  ]
},
{
  id: 'ch6', no: '06', title: '积分法与电工应用', sub: '第6章 · 积分法',
  desc: '求导的逆运算：电荷量、平均值、有效值、能量都靠积分。',
  points: [
    {
      id: '6-1', title: '原函数与不定积分', desc: '求导的逆运算，别忘了积分常数 C',
      tags: ['concept', 'formula'], mathWhere: '高数第6章 · 不定积分',
      qids: ['原函数与不定积分的关系', '不定积分与求导的关系'],
      problem: { text: '（同学“户为鑫”的问题）已知电流 $i(t)$ 求电荷量 $q(t)$，为什么积分后面要加常数 $C$？', given: '电流是电荷量的变化率：$i=\\dfrac{dq}{dt}$' },
      reverse: { electric: '电荷量 $q(t)=\\int i(t)dt+q_0$，$q_0$ 是初始时刻已有的电荷（初始条件）。', math: '不定积分是全体原函数的集合，相差一个任意常数。' },
      concept: {
        html: '<p>如果 $F\'(x)=f(x)$，就称 $F$ 是 $f$ 的一个<b>原函数</b>。原函数不唯一：$F(x)+C$ 仍是原函数（差一个常数）。所以 $f$ 的全体原函数记作<b>不定积分</b> $\\int f(x)dx=F(x)+C$。</p><p>不定积分与求导互为逆运算：$\\left(\\int f dx\\right)\'=f(x)$，$\\int f\'(x)dx=f(x)+C$。$C$ 由具体问题的初始条件确定——例如 $t=0$ 时的电荷量 $q_0$。</p>',
        fig: '<svg viewBox="0 0 300 120" role="img" aria-label="积分与求导互逆"><rect x="20" y="34" width="100" height="50" rx="10" fill="#eef8f4" stroke="#cfe7de"/><text x="70" y="64" font-size="13" text-anchor="middle" fill="#1b8183">f(x)</text><text x="128" y="64" font-size="16" fill="#7aa69c">⇄</text><rect x="180" y="34" width="100" height="50" rx="10" fill="#fdf7e6" stroke="#f0e2b8"/><text x="230" y="64" font-size="13" text-anchor="middle" fill="#8a6a2a">F(x)+C</text><text x="150" y="24" font-size="11" text-anchor="middle" fill="#6a847c">求导 ↓ ↑ 积分</text></svg>'
      },
      formulas: [
        { name: '不定积分定义', math: '$\\int f(x)\\,dx=F(x)+C,\\quad F\'(x)=f(x)$', cond: '$C$ 为任意常数' },
        { name: '与求导互逆', math: '$\\left(\\int f\\,dx\\right)\'=f(x),\\quad \\int f\'(x)\\,dx=f(x)+C$', cond: '求导与积分互逆' }
      ],
      example: { title: '已知 $i(t)=3t^2+2\\,\\text{A}$，求 $q(t)$', steps: ['$q(t)=\\int(3t^2+2)dt=t^3+2t+C$。', '若已知 $t=0$ 时 $q(0)=0$，代入：$0=0+0+C\\Rightarrow C=0$。', '所以 $q(t)=t^3+2t$。'], answer: '$q(t)=t^3+2t+C$；由初始条件定 $C$' },
      mistakes: [
        { text: '做不定积分时漏写 $+C$，或把 $C$ 当成无关紧要。', source: '同学“户为鑫”提问（积分计算）' },
        { text: '把 $\\int f dx$ 与 $\\int f\'dx$ 混淆，方向搞反。', source: '讲义第6章 · 不定积分' }
      ]
    },
    {
      id: '6-2', title: '不定积分公式与计算', desc: '幂、三角、指数积分的常用公式与凑微分',
      tags: ['formula', 'example'], mathWhere: '高数第6章 · 不定积分公式',
      qids: ['基本积分公式的辨析', '不定积分-直接积分法', '第一类换元积分法的实质'],
      problem: { text: '求 $\\int3t^2dt$、$\\int\\cos(2t)dt$、$\\int e^{-t/\\tau}dt$，怎么做最直接？', given: '被积函数是常见初等函数' },
      reverse: { electric: '平均功率、有效值、电荷量的积分最后都化成这些基本公式。', math: '幂函数 $\\int x^a dx=\\dfrac{x^{a+1}}{a+1}+C$（$a\\ne-1$）；三角函数、指数函数直接套公式，复杂时用第一类换元（凑微分）。' },
      concept: {
        html: '<p>常用公式（要背熟）：$\\int x^a dx=\\dfrac{x^{a+1}}{a+1}+C\\,(a\\ne-1)$，$\\int\\dfrac1xdx=\\ln|x|+C$；$\\int\\cos x\\,dx=\\sin x+C$，$\\int\\sin x\\,dx=-\\cos x+C$；$\\int e^xdx=e^x+C$，$\\int a^xdx=\\dfrac{a^x}{\\ln a}+C$。</p><p><b>第一类换元法（凑微分）</b>：$\\int f(g(x))g\'(x)dx=\\int f(u)du$。例如 $\\int\\cos(2t)dt=\\dfrac12\\int\\cos u\\,du=\\dfrac12\\sin(2t)+C$，关键是“把内层导数凑进去”。</p>',
        fig: '<svg viewBox="0 0 320 110" role="img" aria-label="凑微分"><text x="20" y="40" font-size="13" fill="#4b6a61">∫ cos(2t) dt</text><text x="160" y="40" font-size="13" fill="#8a6a2a">u = 2t，du = 2dt</text><text x="20" y="72" font-size="13" fill="#1b8183">= ½ ∫ cos u du</text><text x="180" y="72" font-size="13" fill="#1b8183">= ½ sin(2t) + C</text></svg>'
      },
      formulas: [
        { name: '幂函数积分', math: '$\\int x^a\\,dx=\\dfrac{x^{a+1}}{a+1}+C\\;(a\\ne-1)$', cond: '$a=-1$ 时为 $\\ln|x|+C$' },
        { name: '三角与指数积分', math: '$\\int\\cos x\\,dx=\\sin x+C,\\;\\int\\sin x\\,dx=-\\cos x+C,\\;\\int e^xdx=e^x+C$', cond: '变量要一致，必要时凑微分' }
      ],
      example: { title: '求 $\\int e^{-t/\\tau}dt$', steps: ['令 $u=-\\dfrac{t}{\\tau}$，则 $du=-\\dfrac{dt}{\\tau}$，$dt=-\\tau du$。', '$\\int e^{-t/\\tau}dt=-\\tau\\int e^u du=-\\tau e^u+C=-\\tau e^{-t/\\tau}+C$。', '求导验证：$\\left(-\\tau e^{-t/\\tau}\\right)\'=-\\tau\\cdot\\left(-\\dfrac1\\tau\\right)e^{-t/\\tau}=e^{-t/\\tau}$ ✓。'], answer: '$-\\tau e^{-t/\\tau}+C$' },
      mistakes: [
        { text: '幂函数积分忘记 $a\\ne-1$ 的条件，把 $\\int\\dfrac1xdx$ 写成 $\\dfrac{x^0}{0}$。', source: '同学常见问题' },
        { text: '凑微分时漏掉系数（$\\int\\cos2t\\,dt$ 写成 $\\sin2t+C$）。', source: '同学“户为鑫”提问（积分计算）' }
      ]
    },
    {
      id: '6-3', title: '定积分与区间求积法', desc: '带上下限的积分就是“面积/总量”',
      tags: ['concept', 'formula'], mathWhere: '高数第6章 · 不定积分与定积分的关系',
      qids: [],
      problem: { text: '（同学“廖鹏超”的问题）非正弦周期量的有效值、平均值为什么用 $\\dfrac1T\\int_0^T$ 来算？', given: '周期 $T$，求一个周期内的平均与定积分' },
      reverse: { electric: '有效值 $U=\\sqrt{\\dfrac1T\\int_0^Tu^2(t)dt}$；一周期平均值 $U_{av}=\\dfrac1T\\int_0^Tu(t)dt$。', math: '定积分 $\\int_a^bf(x)dx$ 是带符号的面积；牛顿–莱布尼茨公式 $\\int_a^bf(x)dx=F(b)-F(a)$。' },
      concept: {
        html: '<p><b>定积分</b> $\\int_a^bf(x)dx$ 是曲线下方面积的“代数和”（$x$ 轴上方为正、下方为负）。它和不定积分通过<b>牛顿–莱布尼茨公式</b>相连：$\\int_a^bf(x)dx=F(b)-F(a)$，其中 $F$ 是 $f$ 的一个原函数。</p><p>对周期函数，一个周期的积分除以周期就是“平均值”。<b>有效值</b>是先把函数平方、再求平均、最后开方（均方根），因为瞬时值正负相消，但电阻发热与电流平方成正比。</p>',
        fig: '<svg viewBox="0 0 300 130" role="img" aria-label="定积分面积"><line x1="20" y1="95" x2="290" y2="95" stroke="#7aa69c"/><path d="M40 95 C80 40 120 40 160 95 C200 150 240 150 280 95 L280 95 L40 95 Z" fill="#1b8183" opacity="0.18"/><path d="M40 95 C80 40 120 40 160 95 C200 150 240 150 280 95" fill="none" stroke="#1b8183" stroke-width="3"/><line x1="40" y1="95" x2="40" y2="108" stroke="#6a847c"/><line x1="280" y1="95" x2="280" y2="108" stroke="#6a847c"/><text x="36" y="122" font-size="11" fill="#6a847c">a</text><text x="276" y="122" font-size="11" fill="#6a847c">b</text></svg>'
      },
      formulas: [
        { name: '牛顿–莱布尼茨公式', math: '$\\int_a^b f(x)\\,dx=F(b)-F(a)$', cond: '$F\'(x)=f(x)$' },
        { name: '有效值与平均值', math: '$U=\\sqrt{\\dfrac1T\\int_0^T u^2(t)\\,dt},\\quad U_{av}=\\dfrac1T\\int_0^T u(t)\\,dt$', cond: '周期 $T$ 内积分' }
      ],
      example: { title: '求 $u=U_m\\sin\\omega t$ 一周期平均值', steps: ['$U_{av}=\\dfrac1T\\int_0^T U_m\\sin\\omega t\\,dt$，令 $\\omega t=\\theta$，$\\omega T=2\\pi$。', '$=\\dfrac{U_m}{2\\pi}\\int_0^{2\\pi}\\sin\\theta\\,d\\theta=\\dfrac{U_m}{2\\pi}[-\\cos\\theta]_0^{2\\pi}=0$。', '正半周与负半周面积相抵，平均值为 0；而有效值要先平方再平均。'], answer: '$U_{av}=0$（正弦量一周期平均值为 0）' },
      mistakes: [
        { text: '把定积分当成不定积分，忘记代入上下限 $F(b)-F(a)$。', source: '同学常见问题' },
        { text: '有效值算成“绝对值的平均”，没有“先平方再开方”。', source: '同学“廖鹏超”提问（有效值公式）' }
      ]
    },
    {
      id: '6-4', title: '广义积分、平均值与电工应用', desc: '无穷区间积分、时间常数与能量',
      tags: ['concept', 'example'], mathWhere: '高数第6章 · 广义积分、函数的平均值',
      qids: [],
      problem: { text: 'RC 串联电路电容充电 $u_C(t)=U_0(1-e^{-t/\\tau})$，求电阻在一段时间内消耗的能量与平均功率。', given: '$u_C(0)=0$，最终稳定在 $U_0$，时间常数 $\\tau=RC$' },
      reverse: { electric: '瞬时功率 $p(t)=u(t)i(t)$，能量 $W=\\int_0^T pdt$；稳态前的时间积分会产生 $e^{-t/\\tau}$ 项。', math: '广义积分 $\\int_0^{\\infty}f(t)dt=\\lim_{b\\to\\infty}\\int_0^bf(t)dt$；平均值 = 总量 / 时间。' },
      concept: {
        html: '<p>积分区间无限时称为<b>广义积分</b>：$\\int_0^{\\infty}f(t)dt=\\lim_{b\\to\\infty}\\int_0^bf(t)dt$。工程上，暂态过程经过几个时间常数后基本结束，所以常把积分上限取到 $\\infty$ 来算“全部能量”。</p><p><b>时间常数</b> $\\tau=RC$（RC 电路）或 $\\tau=L/R$（RL 电路）决定暂态快慢。当 $t=\\tau$ 时充电电流衰减到初值的 $e^{-1}\\approx0.368$；工程上常认为 $t=(3\\sim5)\\tau$ 后暂态基本结束，这就是“$3\\tau\\sim5\\tau$ 后进入稳态”的由来。</p>',
        fig: '<svg viewBox="0 0 320 130" role="img" aria-label="指数衰减"><line x1="20" y1="95" x2="300" y2="95" stroke="#7aa69c"/><line x1="40" y1="20" x2="40" y2="108" stroke="#7aa69c"/><path d="M40 25 C70 25 90 60 130 78 C180 98 240 93 290 95" fill="none" stroke="#1b8183" stroke-width="3"/><line x1="85" y1="25" x2="85" y2="95" stroke="#c5692a" stroke-dasharray="3 3"/><text x="82" y="112" font-size="11" fill="#c5692a">τ</text><text x="82" y="20" font-size="11" fill="#c5692a">0.368</text></svg>'
      },
      formulas: [
        { name: '广义积分', math: '$\\int_0^{\\infty}f(t)\\,dt=\\lim_{b\\to\\infty}\\int_0^b f(t)\\,dt$', cond: '极限存在时收敛' },
        { name: '时间常数与指数衰减', math: '$e^{-t/\\tau}\\Big|_{t=\\tau}=e^{-1}\\approx0.368$', cond: '工程上 $3\\tau\\sim5\\tau$ 后基本稳定' }
      ],
      example: { title: '计算 $\\int_0^{\\infty}e^{-t/\\tau}dt$', steps: ['先算定积分：$\\int_0^b e^{-t/\\tau}dt=\\left[-\\tau e^{-t/\\tau}\\right]_0^b=\\tau(1-e^{-b/\\tau})$。', '令 $b\\to\\infty$，$e^{-b/\\tau}\\to0$。', '结果 $\\tau$。物理意义：衰减曲线下的总面积等于初值乘时间常数 $\\tau$。'], answer: '$\\int_0^{\\infty}e^{-t/\\tau}dt=\\tau$' },
      mistakes: [
        { text: '把广义积分当作普通定积分直接代入 $\\infty$，不写极限过程。', source: '同学常见问题' },
        { text: '时间常数 $\\tau$ 与周期 $T$ 混淆，或把 RC、RL 的时间常数记反。', source: '同学“廖鹏超”提问（时间常数推导）' }
      ]
    }
  ]
}
);
