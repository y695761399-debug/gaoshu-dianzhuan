/* 电工里的数学 · 蒸馏内容（第1-3章）
   来源：D:\Desktop\电工数学原稿\电工数学讲义（上）.doc（第1章函数及其图形、第2章三角函数、第3章复数）
   与 D:\Desktop\对电工基础课程中关于数学的问题\ 7份学生提问（匿名引用） */
(window.GAOSHU_EMATH_CHAPTERS = window.GAOSHU_EMATH_CHAPTERS || []).push(
{
  id: 'ch1', no: '01', title: '函数及其图形', sub: '第1章 · 函数及其图形',
  desc: '电路里的电压、电流都是随条件变化的量——先学会用函数描述这种变化关系。',
  points: [
    {
      id: '1-1', title: '函数的定义域', desc: '电阻、时间、电压各有取值范围，这就是定义域',
      tags: ['concept', 'formula'], mathWhere: '高数第1章 · 函数的概念',
      qids: ['函数定义域', '相同函数的判断'],
      problem: { text: '电路中 $U = IR$，已知电压 $U = 220\\,\\text{V}$，电阻 $R$ 可在 $10\\sim100\\,\\Omega$ 之间变化。电流 $I$ 能取哪些值？', given: '给定 $U=220\\,\\text{V}$，$R\\in[10,100]\\,\\Omega$' },
      reverse: { electric: '电流 $I=U/R$，$R$ 越大电流越小；$R$ 不能为 0，否则电路短路。', math: '函数 $y=220/x$ 的定义域是 $x>0$，值域由定义域和对应法则共同决定。' },
      concept: {
        html: '<p><b>函数的两个要素：定义域 + 对应法则。</b>定义域就是自变量所有允许取值的集合。电路中的物理约束（电阻不能为负、时间不能倒流、电压有效值）会自动限制定义域。</p><p>找定义域只需检查三类“禁区”：分母不能为 0；偶次根号下的式子要大于等于 0；对数的真数要大于 0。再加上实际问题本身的取值范围。</p>',
        fig: '<svg viewBox="0 0 320 120" role="img" aria-label="函数定义域示意图"><line x1="20" y1="95" x2="300" y2="95" stroke="#7aa69c"/><line x1="40" y1="15" x2="40" y2="105" stroke="#7aa69c"/><path d="M120 95 C170 95 200 30 260 25" fill="none" stroke="#1b8183" stroke-width="3"/><text x="268" y="30" font-size="12" fill="#1b8183">f(x)</text><text x="265" y="112" font-size="12" fill="#6a847c">x</text></svg>'
      },
      formulas: [
        { name: '实际问题的定义域', math: '$R>0,\\;t\\ge 0,\\;I=\\dfrac{U}{R}$', cond: '由物理意义补充自变量的范围' },
        { name: '定义域的常见禁区', math: '$\\dfrac{1}{x}\\;\\text{要} x\\ne0,\\quad \\sqrt{x}\\;\\text{要} x\\ge0,\\quad \\ln x\\;\\text{要} x>0$', cond: '逐项检查后取交集' }
      ],
      example: { title: '求 $f(x)=\\dfrac{220}{\\sqrt{100-x}}$ 的定义域', steps: ['根号内要非负且分母不为 0：$100-x>0$，得 $x<100$。', '电路问题再补充时间或电阻的非负范围，取 $x\\ge0$。', '取交集：$0\\le x<100$。'], answer: '定义域为 $[0,100)$' },
      mistakes: [
        { text: '只看分母不为 0，忘了偶次根号内的式子必须大于等于 0。', source: '同学常见问题' },
        { text: '只按代数式求，忽略电阻、时间等物理量的取值范围。', source: '讲义第1章 · 函数的定义域' }
      ]
    },
    {
      id: '1-2', title: '分段函数与电工波形', desc: '方波、锯齿波在不同时间段各有一段表达式',
      tags: ['concept', 'example'], mathWhere: '高数第1章 · 分段函数',
      qids: ['分段函数连续性', '分段函数连续性-2'],
      problem: { text: '一个周期方波：$0\\le t<1$ 时 $u=5\\,\\text{V}$，$1\\le t<2$ 时 $u=0\\,\\text{V}$。它到底是一个函数还是两个函数？', given: '周期 $T=2\\,\\text{s}$，取一个周期 $[0,2)$' },
      reverse: { electric: '波形在某时刻切换电平，不同时间段有不同的表达式。', math: '分段函数——定义域分段，每段一个对应法则，整体仍是一个函数。' },
      concept: {
        html: '<p><b>分段函数不是“几个函数”，而是一个函数</b>：它在不同时间段使用不同的算式，各段定义域的并集就是整个函数的定义域。</p><p>看图的关键是<b>分界点</b>：该点的函数值按定义取哪一段，以及左右极限是否相等（即波形是否连续）。电工中的方波、锯齿波、三角波都是典型分段函数。</p>',
        fig: '<svg viewBox="0 0 320 120" role="img" aria-label="方波波形"><line x1="20" y1="95" x2="300" y2="95" stroke="#7aa69c"/><line x1="30" y1="15" x2="30" y2="105" stroke="#7aa69c"/><polyline points="30,35 150,35 150,95 270,95 270,35" fill="none" stroke="#1b8183" stroke-width="3"/><text x="24" y="38" font-size="11" fill="#6a847c">5V</text><text x="144" y="112" font-size="11" fill="#6a847c">T</text></svg>'
      },
      formulas: [
        { name: '方波的分段表达', math: '$u(t)=\\begin{cases}5,&0\\le t<1\\\\0,&1\\le t<2\\end{cases}$', cond: '一个周期内 $T=2$' },
        { name: '分界点连续的条件', math: '$\\lim_{t\\to a^-}u(t)=\\lim_{t\\to a^+}u(t)=u(a)$', cond: '左极限 = 右极限 = 函数值' }
      ],
      example: { title: '锯齿波：$u(t)=2t$（$0\\le t<1$），$u(t)=0$（$1\\le t<2$），求 $t=1$ 处的连续性', steps: ['左极限：$\\lim_{t\\to1^-}2t=2$。', '右极限：$\\lim_{t\\to1^+}0=0$。', '左右极限不相等，$t=1$ 是间断点（跳跃间断点）。'], answer: '在 $t=1$ 处不连续，左右极限分别为 2 和 0' },
      mistakes: [
        { text: '把分段函数当成多个函数；或者求分界点极限时直接把值代入，不看左右。', source: '同学常见问题' },
        { text: '忘记端点开闭（“$<$”还是“$\\le$”），导致定义域表达错误。', source: '讲义第1章 · 波形与函数表达式' }
      ]
    },
    {
      id: '1-3', title: '函数的奇偶性与有界性', desc: '波形对称、信号有界，都是函数的性质',
      tags: ['concept', 'formula'], mathWhere: '高数第1章 · 函数的特性',
      qids: ['函数奇偶性的判断', '函数有界性的判断'],
      problem: { text: '为什么奇次谐波叠加出来的波形关于原点对称，而偶函数波形关于纵轴对称？', given: '任意函数 $f(x)$，定义域关于原点对称' },
      reverse: { electric: '对称波形可以少求一半谐波系数（后面第9章会用到）。', math: '奇偶性 $f(-x)=-f(x)$ 或 $f(-x)=f(x)$；有界性是存在 $M$ 使 $|f(x)|\\le M$。' },
      concept: {
        html: '<p><b>偶函数</b>图像关于纵轴对称：$f(-x)=f(x)$；<b>奇函数</b>图像关于原点对称：$f(-x)=-f(x)$。判断前先看定义域是否关于原点对称，若不对称一定非奇非偶。</p><p><b>有界性</b>是看函数值有没有上下限：存在常数 $M$，使定义域内所有 $|f(x)|\\le M$。交流电的幅值 $U_m$ 就是瞬时值 $u(t)$ 的一个上界，所以它是“有界函数”。</p>',
        fig: '<svg viewBox="0 0 320 120" role="img" aria-label="奇偶对称"><line x1="20" y1="60" x2="300" y2="60" stroke="#7aa69c"/><line x1="160" y1="10" x2="160" y2="110" stroke="#7aa69c"/><path d="M60 95 C110 95 130 60 160 60 C190 60 210 25 260 25" fill="none" stroke="#1b8183" stroke-width="3"/><text x="260" y="20" font-size="11" fill="#1b8183">偶</text></svg>'
      },
      formulas: [
        { name: '奇偶性定义', math: '$f(-x)=-f(x)\\;(\\text{奇}),\\quad f(-x)=f(x)\\;(\\text{偶})$', cond: '定义域须关于原点对称' },
        { name: '有界性', math: '$|f(x)|\\le M,\\quad x\\in D$', cond: '$M$ 为正常数' }
      ],
      example: { title: '判断 $f(x)=x\\sin x$ 的奇偶性', steps: ['定义域 $\\mathbb{R}$ 关于原点对称。', '$f(-x)=(-x)\\sin(-x)=(-x)(-\\sin x)=x\\sin x=f(x)$。', '满足 $f(-x)=f(x)$。'], answer: '偶函数' },
      mistakes: [
        { text: '没先检查定义域是否对称，就直接算 $f(-x)$。', source: '同学常见问题' },
        { text: '把“有界”等同于“有最大值”，把无界函数误认为有界。', source: '讲义第1章 · 函数的几种特性' }
      ]
    },
    {
      id: '1-4', title: '基本初等函数与复合函数', desc: '交流电瞬时值由幂、指数、对数和三角函数层层复合而成',
      tags: ['concept', 'formula'], mathWhere: '高数第1章 · 基本初等函数与复合函数',
      qids: ['复合函数', '复合函数-2'],
      problem: { text: '正弦交流电压 $u=U_m\\sin(\\omega t+\\varphi)$ 是由哪些简单函数“套”起来的？求它的变化率时为什么要一层一层求？', given: '幅值 $U_m$、角频率 $\\omega$、初相 $\\varphi$ 为常数' },
      reverse: { electric: '交流电是“幅值 × 正弦(角频率×时间+初相)”，层次分明。', math: '五类基本初等函数 + 复合函数 $y=f(g(x))$，求导时用链式法则。' },
      concept: {
        html: '<p>五类<b>基本初等函数</b>：幂函数 $y=x^a$、指数函数 $y=a^x$、对数函数 $y=\\log_a x$、三角函数、反三角函数。交流电里最常见的是正弦和指数（暂态过程里的 $e^{-t/\\tau}$）。</p><p><b>复合函数</b>是“函数套函数”：$y=f(u)$，$u=g(x)$，记作 $y=f(g(x))$。拆解时从外到内一层层剥，求导时则从外到内逐层相乘（链式法则）。</p>',
        fig: '<svg viewBox="0 0 320 110" role="img" aria-label="复合函数链"><rect x="20" y="35" width="70" height="38" rx="8" fill="#eaf6f1" stroke="#93c2bd"/><text x="55" y="59" font-size="13" text-anchor="middle" fill="#1b8183">x</text><path d="M95 54 H135" stroke="#1b8183" stroke-width="2" marker-end="url(#a)"/><rect x="140" y="35" width="70" height="38" rx="8" fill="#fdf7e6" stroke="#e3cf9a"/><text x="175" y="59" font-size="12" text-anchor="middle" fill="#8a6a2a">g(x)</text><path d="M215 54 H255" stroke="#1b8183" stroke-width="2" marker-end="url(#a)"/><rect x="260" y="35" width="50" height="38" rx="8" fill="#eaf6f1" stroke="#93c2bd"/><text x="285" y="59" font-size="12" text-anchor="middle" fill="#1b8183">f</text><defs><marker id="a" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 z" fill="#1b8183"/></marker></defs></svg>'
      },
      formulas: [
        { name: '基本初等函数', math: '$x^a,\\;a^x,\\;\\log_a x,\\;\\sin x,\\;\\arcsin x$', cond: '五类基本初等函数' },
        { name: '复合函数', math: '$y=f(u),\\;u=g(x)\\;\\Rightarrow\\;y=f(g(x))$', cond: '注意复合后的定义域' }
      ],
      example: { title: '拆解 $u=220\\sqrt2\\sin(314t+20^\\circ)$', steps: ['最外层：$u=220\\sqrt2\\sin v$。', '内层：$v=314t+40$（$20^\\circ$ 换成弧度）。', '所以 $u$ 是“幂（常数乘）+ 正弦 + 一次函数”的复合。'], answer: '$v=314t+0.349$，$u=220\\sqrt2\\sin v$' },
      mistakes: [
        { text: '只记住函数名，拆复合函数时层次搞反，求导漏乘内层导数。', source: '同学常见问题' },
        { text: '忽略内层函数的取值范围，导致复合后定义域求错。', source: '讲义第1章 · 复合函数' }
      ]
    }
  ]
},
{
  id: 'ch2', no: '02', title: '三角函数', sub: '第2章 · 三角函数',
  desc: '正弦交流电的全部数学基础——角度、弧度、单位圆和弦波。',
  points: [
    {
      id: '2-1', title: '角与弧度制', desc: '50 Hz 工频为什么对应 $\\omega=314$ rad/s',
      tags: ['concept', 'formula'], mathWhere: '高数第2章 · 弧度与角',
      qids: [],
      problem: { text: '我国交流电工频 $f=50\\,\\text{Hz}$，一个周期 $0.02\\,\\text{s}$。为什么计算时常用 $\\omega=314\\,\\text{rad/s}$，而不是 $50$？', given: '$f=50\\,\\text{Hz}$，$T=0.02\\,\\text{s}$' },
      reverse: { electric: '角频率 $\\omega=2\\pi f$ 是每秒转过的“弧度角”。', math: '角度与弧度互化：$\\pi\\,\\text{rad}=180^\\circ$，正弦函数里默认用弧度。' },
      concept: {
        html: '<p>把角度换算成弧度的桥梁是 $180^\\circ=\\pi\\,\\text{rad}$。三角函数 $\\sin$、$\\cos$ 的求导公式只在弧度制下才成立（例如 $(\\sin x)\'=\\cos x$），所以电工计算中相位一律使用弧度。</p><p>角频率 $\\omega$ 表示每秒走过的相位角，频率 $f$ 表示每秒完成的周期数，二者相差 $2\\pi$ 倍。使用计算器时务必确认“角度/弧度”模式与输入一致。</p>',
        fig: '<svg viewBox="0 0 240 130" role="img" aria-label="弧度与角"><circle cx="120" cy="68" r="48" fill="none" stroke="#93c2bd"/><line x1="120" y1="68" x2="168" y2="68" stroke="#7aa69c"/><line x1="120" y1="68" x2="144" y2="26" stroke="#1b8183"/><path d="M146 61 A36 36 0 0 0 137 40" fill="none" stroke="#c5692a"/><text x="150" y="56" font-size="12" fill="#c5692a">θ</text><text x="152" y="86" font-size="11" fill="#6a847c">r</text></svg>'
      },
      formulas: [
        { name: '角度与弧度互化', math: '$180^\\circ=\\pi\\,\\text{rad},\\quad 1^\\circ=\\dfrac{\\pi}{180}\\,\\text{rad}$', cond: '三角函数求导须用弧度' },
        { name: '角频率与频率', math: '$\\omega=2\\pi f=\\dfrac{2\\pi}{T}$', cond: '工频 $50\\,\\text{Hz}$ 时 $\\omega\\approx314$' }
      ],
      example: { title: '把 30° 换成弧度，并求 50 Hz 的角频率', steps: ['$30^\\circ=30\\times\\dfrac{\\pi}{180}=\\dfrac{\\pi}{6}\\approx0.5236\\,\\text{rad}$。', '$\\omega=2\\pi\\times50=100\\pi\\approx314.16\\,\\text{rad/s}$。', '一个周期 $T=1/f=0.02\\,\\text{s}$，对应相位 $2\\pi$。'], answer: '$30^\\circ=\\pi/6\\,\\text{rad}$；$\\omega\\approx314\\,\\text{rad/s}$' },
      mistakes: [
        { text: '计算器停在角度模式，输 $\\sin(\\pi/6)$ 得到错误值。', source: '同学常见问题' },
        { text: '把角频率 $\\omega$ 与频率 $f$ 当成同一个量，相差 $2\\pi$ 倍。', source: '讲义第2章 · 正弦交流电' }
      ]
    },
    {
      id: '2-2', title: '三角函数的定义与象限正负', desc: '单位圆上的 sin、cos，决定瞬时值的正负',
      tags: ['concept', 'formula'], mathWhere: '高数第2章 · 三角函数',
      qids: [],
      problem: { text: '为什么 $u=U_m\\sin(\\omega t+\\varphi)$ 在不同时刻有正有负，而它的有效值却恒为正？', given: '单位圆半径 $r=1$，角 $t$ 的终边与圆交于 $(\\cos t,\\sin t)$' },
      reverse: { electric: '瞬时值随相位正负交替，正半周与负半周各半。', math: '单位圆定义 $\\sin t$、$\\cos t$；各象限正负号“一全正、二正弦、三切、四余弦”。' },
      concept: {
        html: '<p>在单位圆中，角 $t$ 的终边与圆交点为 $(\\cos t,\\sin t)$，所以 $\\sin t$ 是纵坐标、$\\cos t$ 是横坐标。$\\tan t=\\dfrac{\\sin t}{\\cos t}$ 是终边斜率。</p><p>四个象限的符号：第一象限全为正；第二象限只有正弦为正；第三象限正切为正；第四象限只有余弦为正。$\\sin t$ 的周期是 $2\\pi$，在 $[0,2\\pi)$ 内正负各占一半，所以“正负相消”得到平均值 0，但平方后再平均却不为 0（这就是有效值）。</p>',
        fig: '<svg viewBox="0 0 260 140" role="img" aria-label="单位圆与象限"><circle cx="130" cy="70" r="52" fill="none" stroke="#93c2bd"/><line x1="60" y1="70" x2="200" y2="70" stroke="#7aa69c"/><line x1="130" y1="8" x2="130" y2="132" stroke="#7aa69c"/><line x1="130" y1="70" x2="168" y2="30" stroke="#1b8183" stroke-width="2"/><circle cx="168" cy="30" r="3" fill="#c5692a"/><text x="174" y="26" font-size="11" fill="#c5692a">(cos t, sin t)</text><text x="182" y="66" font-size="11" fill="#6a847c">x</text><text x="134" y="16" font-size="11" fill="#6a847c">y</text></svg>'
      },
      formulas: [
        { name: '单位圆定义', math: '$\\sin t=y,\\quad \\cos t=x,\\quad \\tan t=\\dfrac{y}{x}$', cond: '终边与单位圆交于 $(x,y)$' },
        { name: '平方关系', math: '$\\sin^2t+\\cos^2t=1,\\quad \\tan t=\\dfrac{\\sin t}{\\cos t}$', cond: '$\\cos t\\ne0$' }
      ],
      example: { title: '确定 $\\sin(\\omega t+\\varphi)$ 在一个周期内的正负时段', steps: ['令 $s=\\omega t+\\varphi$，$s\\in[0,2\\pi)$ 时正弦在 $(0,\\pi)$ 为正，在 $(\\pi,2\\pi)$ 为负。', '分别解 $0<\\omega t+\\varphi<\\pi$ 与 $\\pi<\\omega t+\\varphi<2\\pi$。', '两段各占半个周期，平均值 $0$，但有效值不为 0。'], answer: '正半周与负半周各占半个周期，平均值为 0' },
      mistakes: [
        { text: '象限正负记混，导致分段求瞬时值时正负号出错。', source: '同学常见问题' },
        { text: '把角度直接当弧度代入三角函数。', source: '讲义第2章 · 三角函数的定义' }
      ]
    },
    {
      id: '2-3', title: '三角公式与正弦量合成', desc: '同频正弦量相加，结果还是同频正弦量',
      tags: ['formula', 'example'], mathWhere: '高数第2章 · 三角函数的其它公式',
      qids: ['复合三角函数求导'],
      problem: { text: '两个同频正弦电压 $u_1=10\\sin\\omega t$、$u_2=10\\sin(\\omega t+60^\\circ)$ 串联，总电压 $u=u_1+u_2$ 是多少？能直接把幅值相加吗？', given: '$u_1,u_2$ 同角频率 $\\omega$，初相分别为 $0^\\circ$ 和 $60^\\circ$' },
      reverse: { electric: '同频正弦量相加仍是同频正弦量，要用相量（或三角公式）合成。', math: '和角公式 $\\sin(\\alpha+\\beta)$ 与辅助角公式 $A\\sin x+B\\cos x$。' },
      concept: {
        html: '<p>同频率正弦量相加时，<b>不能直接把幅值相加</b>，因为它们的相位不同、峰值不同时出现。正确做法是把它们化成同一个 $\\sin(\\omega t)$ 与 $\\cos(\\omega t)$ 的组合，再合并成 $A\\sin(\\omega t+\\varphi)$。</p><p>辅助角公式 $A\\sin x+B\\cos x=\\sqrt{A^2+B^2}\\sin(x+\\varphi)$，其中 $\\tan\\varphi=B/A$。这个公式也是第3章“相量法”的数学依据——相量加法本质上就是这里的三角合成。</p>',
        fig: '<svg viewBox="0 0 320 120" role="img" aria-label="同频正弦量合成"><line x1="20" y1="95" x2="300" y2="95" stroke="#7aa69c"/><path d="M30 60 C70 10 100 10 140 60 C180 110 210 110 250 60" fill="none" stroke="#7aa69c" stroke-width="2" stroke-dasharray="4 3"/><path d="M30 65 C70 25 100 25 140 65 C180 105 210 105 250 65" fill="none" stroke="#1b8183" stroke-width="3"/><text x="255" y="50" font-size="11" fill="#6a847c">u₁</text><text x="255" y="75" font-size="11" fill="#1b8183">u₁+u₂</text></svg>'
      },
      formulas: [
        { name: '辅助角公式', math: '$A\\sin x+B\\cos x=\\sqrt{A^2+B^2}\\sin(x+\\varphi),\\;\\tan\\varphi=\\dfrac{B}{A}$', cond: '$A,B$ 不同时为 0' },
        { name: '和角公式（查表用）', math: '$\\sin(\\alpha\\pm\\beta)=\\sin\\alpha\\cos\\beta\\pm\\cos\\alpha\\sin\\beta$', cond: '角度制与弧度制均可，但须统一' }
      ],
      example: { title: '合成 $u=10\\sin\\omega t+10\\sin(\\omega t+60^\\circ)$', steps: ['展开第二项：$10(\\sin\\omega t\\cos60^\\circ+\\cos\\omega t\\sin60^\\circ)=5\\sin\\omega t+5\\sqrt3\\cos\\omega t$。', '合并：$u=15\\sin\\omega t+5\\sqrt3\\cos\\omega t$。', '辅助角：$\\sqrt{15^2+(5\\sqrt3)^2}=\\sqrt{225+75}=\\sqrt{300}=10\\sqrt3\\approx17.32$，$\\tan\\varphi=\\dfrac{5\\sqrt3}{15}=\\dfrac{\\sqrt3}{3}$，$\\varphi=30^\\circ$。'], answer: '$u\\approx17.32\\sin(\\omega t+30^\\circ)\\,\\text{V}$' },
      mistakes: [
        { text: '直接把两个幅值相加得到 20，忽略相位差。', source: '同学常见问题' },
        { text: '辅助角公式中 $\\tan\\varphi$ 取 $A/B$ 而不是 $B/A$。', source: '讲义第2章 · 三角函数公式' }
      ]
    },
    {
      id: '2-4', title: '正弦交流电的三要素', desc: '幅值、角频率、初相位',
      tags: ['concept', 'formula'], mathWhere: '高数第2章 · 正弦交流电',
      qids: ['复合三角函数求导', '三角极限的计算'],
      problem: { text: '已知 $u=220\\sqrt2\\sin(314t+20^\\circ)\\,\\text{V}$，有效值、最大值、频率、周期、初相分别是多少？', given: '电压瞬时值表达式 $u=U_m\\sin(\\omega t+\\varphi)$' },
      reverse: { electric: '$U_m$（最大值/幅值）、$\\omega$、$\\varphi$ 是正弦量的三要素。', math: '观察 $A\\sin(\\omega t+\\varphi)$ 各参数，再套用 $U=U_m/\\sqrt2$。' },
      concept: {
        html: '<p>正弦交流量的完整表达式为 $u=U_m\\sin(\\omega t+\\varphi)$ 或 $u=U_m\\sin(\\omega t+\\varphi)$（以弧度计）。<b>三要素</b>：最大值 $U_m$（幅值）、角频率 $\\omega$、初相位 $\\varphi$。</p><p><b>有效值</b>是按“热效应等效”定义的：$U=\\dfrac{U_m}{\\sqrt2}$，所以工地常用的“220 V”是有效值，对应的幅值约 311 V。周期 $T=2\\pi/\\omega$，频率 $f=1/T$。初相可以为负，表示波形向右平移（滞后）。</p>',
        fig: '<svg viewBox="0 0 320 120" role="img" aria-label="正弦三要素"><line x1="20" y1="78" x2="300" y2="78" stroke="#7aa69c"/><line x1="40" y1="15" x2="40" y2="100" stroke="#7aa69c"/><path d="M40 78 C75 18 110 18 145 78 C180 138 215 138 250 78" fill="none" stroke="#1b8183" stroke-width="3"/><line x1="40" y1="48" x2="306" y2="48" stroke="#c5692a" stroke-dasharray="4 3"/><text x="280" y="44" font-size="11" fill="#c5692a">Uₘ</text><text x="245" y="98" font-size="11" fill="#6a847c">T</text></svg>'
      },
      formulas: [
        { name: '正弦量三要素', math: '$u=U_m\\sin(\\omega t+\\varphi_u)$', cond: '$\\varphi_u$ 单位为弧度或度，须注明' },
        { name: '有效值与频率', math: '$U=\\dfrac{U_m}{\\sqrt2},\\quad T=\\dfrac{2\\pi}{\\omega},\\quad f=\\dfrac{1}{T}$', cond: '仅适用于正弦量' }
      ],
      example: { title: '读 $u=220\\sqrt2\\sin(314t+20^\\circ)\\text{V}$', steps: ['最大值 $U_m=220\\sqrt2\\approx311\\,\\text{V}$。', '有效值 $U=U_m/\\sqrt2=220\\,\\text{V}$。', '角频率 $\\omega=314\\,\\text{rad/s}$，周期 $T=\\dfrac{2\\pi}{314}\\approx0.02\\,\\text{s}$，频率 $f=50\\,\\text{Hz}$。', '初相 $\\varphi=20^\\circ$（换算成弧度约 $0.349\\,\\text{rad}$）。'], answer: '$U_m\\approx311\\,\\text{V}$，$U=220\\,\\text{V}$，$f=50\\,\\text{Hz}$，$T=0.02\\,\\text{s}$，$\\varphi=20^\\circ$' },
      mistakes: [
        { text: '把有效值 220 V 当成最大值代入 $\\sin$ 表达式。', source: '同学常见问题' },
        { text: '相位与时间混淆：相位是 $\\omega t+\\varphi$，单位是弧度。', source: '讲义第2章 · 正弦交流电' }
      ]
    },
    {
      id: '2-5', title: '三角函数图像与反三角函数', desc: '用反正切求阻抗角，用图像判断超前与滞后',
      tags: ['concept', 'formula'], mathWhere: '高数第2章 · 三角函数的特性及其图形',
      qids: [],
      problem: { text: '阻抗 $Z=R+jX$ 的阻抗角 $\\varphi=\\arctan(X/R)$ 怎么确定？为什么有时要加 $180^\\circ$？', given: '电阻 $R>0$，电抗 $X$ 可正可负' },
      reverse: { electric: '阻抗角的正负决定电路呈感性（$X>0$）还是容性（$X<0$）。', math: '正弦/余弦图像与周期；反三角函数取主值，再按象限修正。' },
      concept: {
        html: '<p>正弦、余弦、正切都是周期函数：$\\sin$、$\\cos$ 周期 $2\\pi$，$\\tan$ 周期 $\\pi$。要由三角函数值反过来求角，就用反三角函数，但必须取<b>主值</b>：$\\arcsin$ 的值域是 $[-\\frac{\\pi}{2},\\frac{\\pi}{2}]$，$\\arctan$ 的值域是 $(-\\frac{\\pi}{2},\\frac{\\pi}{2})$。</p><p>在交流电路里 $R$ 恒为正、$X=X_L-X_C$ 可正可负，所以 $X/R$ 的符号直接决定 $\\varphi$ 在 $-90^\\circ\\sim90^\\circ$ 之间，通常不需要再加 $180^\\circ$；但在把复数从代数式化极坐标时，若实部为负，就要按象限把角修正到 $(\\pi/2,\\pi)$ 或 $(-\\pi,-\\pi/2)$。</p>',
        fig: '<svg viewBox="0 0 320 120" role="img" aria-label="正弦与反正弦主值"><line x1="20" y1="78" x2="300" y2="78" stroke="#7aa69c"/><line x1="160" y1="10" x2="160" y2="104" stroke="#7aa69c"/><path d="M40 78 C70 10 100 10 130 78 C160 146 190 146 220 78 C235 46 250 30 280 20" fill="none" stroke="#1b8183" stroke-width="3"/><text x="285" y="24" font-size="11" fill="#1b8183">sin x</text></svg>'
      },
      formulas: [
        { name: '反三角函数主值', math: '$\\arcsin x\\in\\left[-\\dfrac{\\pi}{2},\\dfrac{\\pi}{2}\\right],\\quad \\arctan x\\in\\left(-\\dfrac{\\pi}{2},\\dfrac{\\pi}{2}\\right)$', cond: '结果只看主值区间' },
        { name: '阻抗角', math: '$\\varphi=\\arctan\\dfrac{X}{R}$', cond: '$Z=R+jX$，$R>0$' }
      ],
      example: { title: '求 $Z=10+j10$ 的阻抗角并判断电路性质', steps: ['$X/R=10/10=1$。', '$\\varphi=\\arctan1=\\dfrac{\\pi}{4}=45^\\circ$。', '$X>0$，阻抗角为正，电路呈感性。'], answer: '$\\varphi=45^\\circ$，感性电路' },
      mistakes: [
        { text: '求反三角函数时没取主值，写出多个解或把 $\\arctan(-1)$ 写成 $135^\\circ$。', source: '同学常见问题' },
        { text: '判断超前/滞后时只看初相符号，不看谁减谁。', source: '讲义第2章 · 反三角函数与相位' }
      ]
    }
  ]
},
{
  id: 'ch3', no: '03', title: '复数', sub: '第3章 · 复数',
  desc: '相量法的数学核心：把正弦量变成复数，让加减乘除代替三角运算。',
  points: [
    {
      id: '3-1', title: '复数的定义与三种表示', desc: '直角坐标、极坐标、指数形式怎么互相转换',
      tags: ['concept', 'formula'], mathWhere: '高数第3章 · 复数',
      qids: [],
      problem: { text: '复数 $z=3+j4$ 在复平面上是什么点？它的模和辐角是多少？电工里用它表示什么？', given: '$j$ 为虚数单位，$j^2=-1$' },
      reverse: { electric: '正弦量用相量（复数）表示，实部虚部对应 $\\cos$ 与 $\\sin$ 分量。', math: '复数是点/向量；模 $r=|z|$、辐角 $\\theta$；三种表示可互化。' },
      concept: {
        html: '<p>复数 $z=a+jb$ 由实部 $a$ 和虚部 $b$ 组成，在复平面上对应点 $(a,b)$（也对应从原点出发的向量）。<b>三种表示</b>：代数式 $z=a+jb$；三角式 $z=r(\\cos\\theta+j\\sin\\theta)$；指数式 $z=re^{j\\theta}$。</p><p>模 $r=\\sqrt{a^2+b^2}$；辐角 $\\theta$ 要按象限确定：$a>0$ 时 $\\theta=\\arctan(b/a)$；$a<0,b>0$ 时 $\\theta=\\pi-\\arctan|b/a|$；$a<0,b<0$ 时 $\\theta=-\\pi+\\arctan|b/a|$。这一点正是同学最容易错的地方。</p>',
        fig: '<svg viewBox="0 0 260 140" role="img" aria-label="复平面"><line x1="30" y1="75" x2="230" y2="75" stroke="#7aa69c"/><line x1="130" y1="10" x2="130" y2="132" stroke="#7aa69c"/><line x1="130" y1="75" x2="184" y2="30" stroke="#1b8183" stroke-width="2.5"/><circle cx="184" cy="30" r="3.5" fill="#c5692a"/><text x="190" y="26" font-size="11" fill="#c5692a">3+j4</text><text x="205" y="72" font-size="11" fill="#6a847c">实轴</text><text x="134" y="18" font-size="11" fill="#6a847c">虚轴</text><text x="150" y="60" font-size="11" fill="#1b8183">r</text></svg>'
      },
      formulas: [
        { name: '三种表示', math: '$z=a+jb=r(\\cos\\theta+j\\sin\\theta)=re^{j\\theta}$', cond: '$r=|z|\\ge0$，$\\theta=\\arg z$' },
        { name: '模与辐角', math: '$r=\\sqrt{a^2+b^2},\\quad \\tan\\theta=\\dfrac{b}{a}$', cond: '须按点在哪个象限修正 $\\theta$' }
      ],
      example: { title: '把 $z=3+j4$ 化为极坐标', steps: ['$r=\\sqrt{3^2+4^2}=\\sqrt{25}=5$。', '点在第一象限，$\\theta=\\arctan(4/3)\\approx53.13^\\circ$。', '极坐标写作 $5\\angle53.13^\\circ$，指数形式 $5e^{j53.13^\\circ}$。'], answer: '$z=5\\angle53.13^\\circ=5e^{j53.13^\\circ}$' },
      mistakes: [
        { text: '不判断象限，直接用 $\\arctan(b/a)$ 当辐角（例如 $z=-3+j4$ 会错）。', source: '同学常见问题' },
        { text: '把 $j$ 当成普通字母或写成 $-1$，忘记 $j^2=-1$。', source: '讲义第3章 · 复数表示法' }
      ]
    },
    {
      id: '3-2', title: '欧拉公式与指数表示', desc: '$e^{j\\theta}=\\cos\\theta+j\\sin\\theta$ 把旋转变成乘法',
      tags: ['concept', 'formula'], mathWhere: '高数第3章 · 欧拉公式和指数函数表示',
      qids: ['指数与三角函数乘积求导'],
      problem: { text: '为什么相量乘 $j$ 就等于“相位超前 $90^\\circ$”？$e^{j\\theta}$ 的几何意义是什么？', given: '$e$ 为自然底数，$\\theta$ 为弧度角' },
      reverse: { electric: '相量乘 $j$、$-j$ 分别对应超前、滞后 $90^\\circ$。', math: '欧拉公式与指数形式；复数乘法的模与角规律。' },
      concept: {
        html: '<p><b>欧拉公式</b> $e^{j\\theta}=\\cos\\theta+j\\sin\\theta$ 把“指数”和“旋转”连了起来。当 $\\theta$ 变化时，$e^{j\\theta}$ 在复平面上绕原点转圈；所以乘上 $e^{j\\varphi}$ 就是让相量旋转 $\\varphi$ 角。</p><p>阻抗角为 $\\varphi$ 时，电流相量 $\\dot I=\\dfrac{\\dot U}{Z}$ 中分母 $Z=|Z|e^{j\\varphi}$ 的 $e^{j\\varphi}$ 跑到分母里，对应电流相位滞后 $\\varphi$。所以 $j$ 既是一个数，也是一个“90° 旋转器”。</p>',
        fig: '<svg viewBox="0 0 260 140" role="img" aria-label="复平面旋转"><circle cx="130" cy="72" r="46" fill="none" stroke="#cfe3dc"/><line x1="70" y1="72" x2="195" y2="72" stroke="#7aa69c"/><line x1="130" y1="12" x2="130" y2="132" stroke="#7aa69c"/><line x1="130" y1="72" x2="176" y2="72" stroke="#1b8183" stroke-width="2.5"/><line x1="130" y1="72" x2="130" y2="26" stroke="#c5692a" stroke-width="2.5"/><path d="M166 72 A36 36 0 0 0 130 36" fill="none" stroke="#c5692a"/><text x="138" y="58" font-size="11" fill="#c5692a">90°</text></svg>'
      },
      formulas: [
        { name: '欧拉公式', math: '$e^{j\\theta}=\\cos\\theta+j\\sin\\theta$', cond: '$\\theta$ 用弧度' },
        { name: '旋转因子', math: '$j=e^{j\\frac{\\pi}{2}},\\;-j=e^{-j\\frac{\\pi}{2}}$', cond: '乘以 $j$ = 相位超前 $90^\\circ$' }
      ],
      example: { title: '把 $5\\angle30^\\circ$ 乘上 $e^{j60^\\circ}$', steps: ['写成指数式：$5e^{j30^\\circ}\\cdot e^{j60^\\circ}$。', '模相乘：$5\\times1=5$；角相加：$30^\\circ+60^\\circ=90^\\circ$。', '结果 $5e^{j90^\\circ}=5(\\cos90^\\circ+j\\sin90^\\circ)=5j$。'], answer: '$5j$，即相位超前 $90^\\circ$' },
      mistakes: [
        { text: '圆周率与角度混用：$e^{j30}$ 表示 $30$ 弧度，不是 $30^\\circ$。', source: '同学常见问题' },
        { text: '把 $e^{j\\theta}$ 的虚部写成 $\\cos\\theta$（正弦余弦颠倒）。', source: '讲义第3章 · 欧拉公式' }
      ]
    },
    {
      id: '3-3', title: '复数的四则运算与共轭', desc: '加减用代数式，乘除用极坐标',
      tags: ['concept', 'formula'], mathWhere: '高数第3章 · 复数的四则运算',
      qids: [],
      problem: { text: '（同学“马金宝”的问题）算复数加减乘除时，什么时候用直角坐标、什么时候用极坐标？为什么我总算错符号？', given: '任意两个复数 $z_1=a+jb=r_1\\angle\\theta_1$，$z_2=c+jd=r_2\\angle\\theta_2$' },
      reverse: { electric: 'RLC 混联电路里，阻抗串联相加、并联求倒数，全是复数运算。', math: '加减用坐标形式；乘除用极坐标形式；除法用共轭有理化。' },
      concept: {
        html: '<p><b>加减法用直角坐标</b>：实部和实部加，虚部和虚部加，因为虚数单位和实数单位是“两种量纲”，不能混在一起。所以 $a+jb$ 与 $c+jd$ 相加等于 $(a+c)+j(b+d)$。</p><p><b>乘除法用极坐标</b>：模相乘（除）、角相加（减）。除法若用直角坐标，分母乘上共轭复数把虚部去掉：$\\dfrac{1}{a+jb}=\\dfrac{a-jb}{a^2+b^2}$。共轭复数的性质 $z\\bar z=|z|^2$ 是这一步的关键。</p>',
        fig: '<svg viewBox="0 0 320 120" role="img" aria-label="复数加减与乘除"><rect x="14" y="16" width="140" height="88" rx="10" fill="#eef8f4" stroke="#cfe7de"/><text x="84" y="40" font-size="12" text-anchor="middle" fill="#1b8183">加减 → 直角坐标</text><text x="84" y="66" font-size="13" text-anchor="middle" fill="#1f4f43">(a±c)+j(b±d)</text><rect x="166" y="16" width="140" height="88" rx="10" fill="#fdf7e6" stroke="#f0e2b8"/><text x="236" y="40" font-size="12" text-anchor="middle" fill="#8a6a2a">乘除 → 极坐标</text><text x="236" y="66" font-size="13" text-anchor="middle" fill="#5e4a14">r₁r₂∠(θ₁±θ₂)</text></svg>'
      },
      formulas: [
        { name: '加减与乘法', math: '$(a+jb)\\pm(c+jd)=(a\\pm c)+j(b\\pm d)$，$(r_1\\angle\\theta_1)(r_2\\angle\\theta_2)=r_1r_2\\angle(\\theta_1+\\theta_2)$', cond: '同阶级运算' },
        { name: '除法与共轭', math: '$\\dfrac{1}{a+jb}=\\dfrac{a-jb}{a^2+b^2},\\quad z\\bar z=|z|^2$', cond: '分母有理化' }
      ],
      example: { title: '计算 $\\dfrac{1}{3+j4}$ 与 $z_1z_2$', steps: ['共轭有理化：$\\dfrac{1}{3+j4}=\\dfrac{3-j4}{3^2+4^2}=\\dfrac{3}{25}-j\\dfrac{4}{25}=0.12-j0.16$。', '验证：$0.12-j0.16$ 的模为 $1/5=0.2$，辐角 $-53.13^\\circ$，正好是 $5\\angle53.13^\\circ$ 的倒数。', '乘除改用极坐标：模乘/除，角加/减。'], answer: '$\\dfrac{1}{3+j4}=0.12-j0.16$' },
      mistakes: [
        { text: '加减时用极坐标直接加模和角——完全错误。', source: '同学“马金宝”提问' },
        { text: '除法时乘共轭复数，符号却写成 $a+jb$ 而不是 $a-jb$。', source: '同学常见问题' }
      ]
    },
    {
      id: '3-4', title: '复数阻抗（R、L、C 串联）', desc: '把电阻、电感、电容统一成复阻抗 $Z=R+jX$',
      tags: ['concept', 'example'], mathWhere: '高数第3章 · 复数阻抗',
      qids: [],
      problem: { text: '（同学“马秀花”的问题）家用单相交流电路：$U=220\\,\\text{V}$，$f=50\\,\\text{Hz}$，电阻 $R=10\\,\\Omega$ 与电感 $L=31.8\\,\\text{mH}$ 串联。求感抗、复阻抗、电流相量，并验证 $\\dot U=\\dot I Z$。', given: '$U=220\\,\\text{V}$，$f=50\\,\\text{Hz}$，$R=10\\,\\Omega$，$L=31.8\\,\\text{mH}$，取 $\\dot U=220\\angle0^\\circ$' },
      reverse: { electric: '感抗 $X_L=\\omega L$，容抗 $X_C=\\dfrac{1}{\\omega C}$，串联总阻抗 $Z=R+j(X_L-X_C)$。', math: '复数的模与辐角、复数除法和欧姆定律的相量形式 $\\dot U=\\dot I Z$。' },
      concept: {
        html: '<p>把三元件统一写成复阻抗：电阻 $Z_R=R$（纯实数）；电感 $Z_L=j\\omega L=jX_L$（虚部为正）；电容 $Z_C=\\dfrac{1}{j\\omega C}=-j\\dfrac{1}{\\omega C}=-jX_C$（虚部为负）。串联时直接相加：$Z=R+j(X_L-X_C)=R+jX$。</p><p>复阻抗的<b>模</b> $|Z|=\\sqrt{R^2+X^2}$ 决定电流大小；<b>辐角</b> $\\varphi=\\arctan\\dfrac{X}{R}$ 决定电流比电压滞后（$X>0$，感性）还是超前（$X<0$，容性）。电流相量 $\\dot I=\\dfrac{\\dot U}{Z}$，代入 $|Z|\\angle\\varphi$ 得 $|I|=\\dfrac{U}{|Z|}$、$\\psi_i=\\psi_u-\\varphi$。</p>',
        fig: '<svg viewBox="0 0 340 130" role="img" aria-label="RLC串联电路"><line x1="30" y1="40" x2="70" y2="40" stroke="#1b8183" stroke-width="2"/><rect x="70" y="26" width="52" height="28" fill="#fff" stroke="#1b8183" stroke-width="2"/><text x="96" y="44" font-size="12" text-anchor="middle" fill="#1b8183">R</text><line x1="122" y1="40" x2="142" y2="40" stroke="#1b8183" stroke-width="2"/><path d="M142 40 q8 -14 16 0 q8 14 16 0 q8 -14 16 0 q8 14 16 0" fill="none" stroke="#1b8183" stroke-width="2"/><text x="174" y="22" font-size="12" text-anchor="middle" fill="#1b8183">L</text><line x1="206" y1="40" x2="226" y2="40" stroke="#1b8183" stroke-width="2"/><line x1="226" y1="30" x2="226" y2="50" stroke="#1b8183" stroke-width="2"/><line x1="238" y1="30" x2="238" y2="50" stroke="#1b8183" stroke-width="2"/><line x1="238" y1="40" x2="316" y2="40" stroke="#1b8183" stroke-width="2"/><line x1="30" y1="40" x2="30" y2="92" stroke="#1b8183" stroke-width="2"/><line x1="316" y1="40" x2="316" y2="92" stroke="#1b8183" stroke-width="2"/><line x1="30" y1="92" x2="316" y2="92" stroke="#1b8183" stroke-width="2"/><circle cx="173" cy="92" r="12" fill="#fff" stroke="#1b8183" stroke-width="2"/><text x="173" y="97" font-size="11" text-anchor="middle" fill="#1b8183">U</text></svg>'
      },
      formulas: [
        { name: '感抗与复阻抗', math: '$X_L=\\omega L,\\quad Z=R+j(X_L-X_C),\\quad |Z|=\\sqrt{R^2+X^2}$', cond: '$\\omega=2\\pi f$，电容 $Z_C=-j\\dfrac{1}{\\omega C}$' },
        { name: '相量形式欧姆定律', math: '$\\dot U=\\dot I Z,\\quad \\dot I=\\dfrac{\\dot U}{Z},\\quad \\varphi=\\arctan\\dfrac{X}{R}$', cond: 'U、I 为相量（复数）' }
      ],
      example: { title: '求解上述 RL 串联电路', steps: ['$\\omega=2\\pi\\times50\\approx314\\,\\text{rad/s}$，$X_L=\\omega L=314\\times0.0318\\approx10\\,\\Omega$。', '$Z=R+jX_L=10+j10$，$|Z|=\\sqrt{100+100}=\\sqrt{200}\\approx14.14\\,\\Omega$，$\\varphi=\\arctan(10/10)=45^\\circ$。', '取 $\\dot U=220\\angle0^\\circ$，则 $\\dot I=\\dfrac{220\\angle0^\\circ}{14.14\\angle45^\\circ}=15.56\\angle{-45^\\circ}\\,\\text{A}$，瞬时值 $i=15.56\\sqrt2\\sin(314t-45^\\circ)\\,\\text{A}$。', '验证：$\\dot I Z=15.56\\angle{-45^\\circ}\\times14.14\\angle45^\\circ=220\\angle0^\\circ=\\dot U$。'], answer: '$X_L\\approx10\\,\\Omega$，$Z=10+j10=(14.14\\angle45^\\circ)\\,\\Omega$，$\\dot I=15.56\\angle{-45^\\circ}\\,\\text{A}$' },
      mistakes: [
        { text: '电容容抗写成 $j\\omega C$（漏了倒数和负号）。', source: '同学“马金宝”提问' },
        { text: '求电流时用 $220/10$ 只除电阻，忘了乘电梯的“模”。', source: '同学常见问题' }
      ]
    },
    {
      id: '3-5', title: '棣莫弗定理与相量旋转', desc: '复数相乘除，对应模乘除、角加减',
      tags: ['formula', 'example'], mathWhere: '高数第3章 · 棣莫弗定理',
      qids: [],
      problem: { text: '（同学“廖鹏超”的问题）相量运算和相位关系总是对不上——为什么乘以 $j$ 是超前 $90^\\circ$，除以 $j$ 是滞后 $90^\\circ$？', given: '$z=r\\angle\\theta$，$j=e^{j90^\\circ}$' },
      reverse: { electric: '相量乘除 j 表示相位旋转；阻抗的求逆对应导纳。', math: '棣莫弗定理：$(r\\angle\\theta)^n=r^n\\angle(n\\theta)$；乘法模相乘、角相加。' },
      concept: {
        html: '<p><b>棣莫弗定理</b>是复数乘法的直接推论：$(r\\angle\\theta)^n=r^n\\angle(n\\theta)$。其核心规律只有两条：<b>模相乘（除），角相加（减）</b>。因为复数相乘时 $(r_1e^{j\\theta_1})(r_2e^{j\\theta_2})=r_1r_2e^{j(\\theta_1+\\theta_2)}$。</p><p>把 $j$ 写成 $e^{j90^\\circ}$、$-j=e^{-j90^\\circ}$，就能立刻看出：乘 $j$ 是角加 $90^\\circ$（超前），除 $j$ 是角减 $90^\\circ$（滞后）。这也是相量图里“逆时针超前、顺时针滞后”的数学根源。</p>',
        fig: '<svg viewBox="0 0 280 140" role="img" aria-label="相位旋转90度"><ellipse cx="140" cy="74" rx="70" ry="52" fill="none" stroke="#cfe3dc" stroke-dasharray="4 3"/><line x1="55" y1="74" x2="225" y2="74" stroke="#7aa69c"/><line x1="140" y1="10" x2="140" y2="134" stroke="#7aa69c"/><line x1="140" y1="74" x2="205" y2="22" stroke="#1b8183" stroke-width="2.5"/><line x1="140" y1="74" x2="205" y2="74" stroke="#c5692a" stroke-width="2.5"/><text x="210" y="70" font-size="11" fill="#c5692a">I</text><text x="210" y="22" font-size="11" fill="#1b8183">jI</text></svg>'
      },
      formulas: [
        { name: '乘法与除法', math: '$(r_1\\angle\\theta_1)(r_2\\angle\\theta_2)=r_1r_2\\angle(\\theta_1+\\theta_2)$，$\\dfrac{r_1\\angle\\theta_1}{r_2\\angle\\theta_2}=\\dfrac{r_1}{r_2}\\angle(\\theta_1-\\theta_2)$', cond: '乘除一律用极坐标/指数式' },
        { name: '棣莫弗定理', math: '$(r\\angle\\theta)^n=r^n\\angle(n\\theta)$', cond: '$n$ 为正整数时直接成立' }
      ],
      example: { title: '计算 $(2\\angle30^\\circ)^3$ 与 $-j\\cdot(4\\angle0^\\circ)$', steps: ['$(2\\angle30^\\circ)^3=2^3\\angle(3\\times30^\\circ)=8\\angle90^\\circ=8j$。', '$-j=e^{-j90^\\circ}$，乘上 $4\\angle0^\\circ$：$4\\angle{-90^\\circ}=-4j$，即相位滞后 $90^\\circ$。'], answer: '$8\\angle90^\\circ=8j$；$4\\angle0^\\circ$ 乘 $-j$ 得 $4\\angle{-90^\\circ}$' },
      mistakes: [
        { text: '用棣莫弗定理时忘了模也要 $n$ 次方，或角漏乘 $n$。', source: '同学常见问题' },
        { text: '超前/滞后方向画反：把“乘 $j$”当成顺时针转。', source: '同学“廖鹏超”提问' }
      ]
    },
    {
      id: '3-6', title: '用复数表示对称三相电压', desc: '三个互差 120° 的相量，和为零',
      tags: ['concept', 'formula'], mathWhere: '高数第3章 · 复数与三相交流电',
      qids: [],
      problem: { text: '对称三相电压 $u_A=U_m\\sin\\omega t$、$u_B=U_m\\sin(\\omega t-120^\\circ)$、$u_C=U_m\\sin(\\omega t+120^\\circ)$，为什么它们的相量和为 0？线电压是相电压的几倍？', given: '三相对称，有效值 $U$，相序 A→B→C' },
      reverse: { electric: '三相电源线电压 $U_{AB}=\\sqrt3U_A$，相位超前 $30^\\circ$。', math: '复数相量求和；$1+e^{-j120^\\circ}+e^{j120^\\circ}=0$；线电压是两个相量之差。' },
      concept: {
        html: '<p>把三相对称量写成相量：$\\dot U_A=U\\angle0^\\circ$，$\\dot U_B=U\\angle{-120^\\circ}$，$\\dot U_C=U\\angle120^\\circ$。三者在复平面上互差 $120^\\circ$、模相等，构成一个“等边三角形”，所以相量和为零：$\\dot U_A+\\dot U_B+\\dot U_C=0$。</p><p><b>线电压</b>是两相电压之差，例如 $\\dot U_{AB}=\\dot U_A-\\dot U_B=U\\angle0^\\circ-U\\angle{-120^\\circ}$。用复数运算求得模为 $\\sqrt3U$、相位为 $30^\\circ$，所以 $U_{AB}=\\sqrt3U_A\\angle30^\\circ$。这正是配电系统“相电压 220 V、线电压 380 V”的来源。</p>',
        fig: '<svg viewBox="0 0 280 150" role="img" aria-label="三相相量图"><circle cx="140" cy="80" r="52" fill="none" stroke="#cfe3dc"/><line x1="140" y1="80" x2="190" y2="80" stroke="#1b8183" stroke-width="2.5"/><line x1="140" y1="80" x2="114" y2="125" stroke="#c5692a" stroke-width="2.5"/><line x1="140" y1="80" x2="114" y2="35" stroke="#8a5a12" stroke-width="2.5"/><text x="192" y="76" font-size="11" fill="#1b8183">A</text><text x="98" y="132" font-size="11" fill="#c5692a">B</text><text x="98" y="30" font-size="11" fill="#8a5a12">C</text></svg>'
      },
      formulas: [
        { name: '三相对称相量', math: '$\\dot U_A=U\\angle0^\\circ,\\;\\dot U_B=U\\angle{-120^\\circ},\\;\\dot U_C=U\\angle120^\\circ$', cond: '相序 A→B→C 时 B 滞后 A $120^\\circ$' },
        { name: '相量和与线电压', math: '$\\dot U_A+\\dot U_B+\\dot U_C=0,\\quad \\dot U_{AB}=\\sqrt3\\dot U_A\\angle30^\\circ$', cond: '仅对称三相系统' }
      ],
      example: { title: '验证三相相量和为零', steps: ['$1+e^{-j120^\\circ}+e^{j120^\\circ}=1+2\\cos120^\\circ$。', '$\\cos120^\\circ=-\\dfrac12$，所以 $1+2\\left(-\\dfrac12\\right)=0$。', '故 $\\dot U_A+\\dot U_B+\\dot U_C=U\\cdot0=0$。'], answer: '三个相量之和为 0；$U_{AB}=\\sqrt3U_A\\angle30^\\circ$' },
      mistakes: [
        { text: '把 B、C 的相位符号写反（相序搞错），得出错误的相序和旋转方向。', source: '同学常见问题' },
        { text: '把 $U_{AB}=\\sqrt3U_A$ 记成 $U_A=\\sqrt3U_{AB}$，或漏掉 $30^\\circ$ 相位。', source: '同学“廖鹏超”提问（对称分量法）' }
      ]
    }
  ]
}
);
