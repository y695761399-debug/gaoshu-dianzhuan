/* 电工里的数学 · 蒸馏内容（第7-9章）
   来源：D:\Desktop\电工数学原稿\电工数学讲义（下）.doc（第7章常微分方程、第8章矢量、第9章傅立叶级数） */
(window.GAOSHU_EMATH_CHAPTERS = window.GAOSHU_EMATH_CHAPTERS || []).push(
{
  id: 'ch7', no: '07', title: '常微分方程', sub: '第7章 · 常微分方程',
  desc: '暂态过程（充电、放电、振荡）的电压电流都满足微分方程——学会列它、解它。',
  points: [
    {
      id: '7-1', title: '微分方程的概念与阶', desc: '方程里含未知函数的导数；阶数看最高几阶导数',
      tags: ['concept', 'formula'], mathWhere: '高数第7章 · 微分方程的概念',
      qids: [],
      problem: { text: 'RC 串联电路充电时，为什么电压 $u_C$ 满足 $RC\\dfrac{du_C}{dt}+u_C=U$？', given: '电阻电压 $u_R=Ri=iRC\\dfrac{du_C}{dt}$，KVL：$u_R+u_C=U$' },
      reverse: { electric: '电容电流 $i=C\\dfrac{du_C}{dt}$，代入 KVL 得到含导数的方程。', math: '含未知函数及其导数的方程叫微分方程；最高阶导数的阶数就是方程的阶；满足方程的函数叫解。' },
      concept: {
        html: '<p><b>微分方程</b>是含有未知函数及其导数的方程。例如 $y\'+2y=0$ 是一阶微分方程；$y\'\'+y\'+y=0$ 是二阶微分方程，因为最高出现二阶导数。</p><p><b>解</b>是能使方程成为恒等式的函数；含任意常数的解叫通解，常数的个数等于方程的阶数；再用初始条件确定常数后得到的解叫特解。电路中的初始条件就是“$t=0$ 时的电压/电流”，所以暂态问题一定是“微分方程 + 初始条件”。</p>',
        fig: '<svg viewBox="0 0 320 120" role="img" aria-label="微分方程与电路"><rect x="16" y="34" width="120" height="52" rx="10" fill="#eef8f4" stroke="#cfe7de"/><text x="76" y="55" font-size="12" text-anchor="middle" fill="#1b8183">RC 电路</text><text x="76" y="73" font-size="11" text-anchor="middle" fill="#4b6a61">KVL + i=C du/dt</text><text x="150" y="64" font-size="16" fill="#7aa69c">→</text><rect x="176" y="34" width="128" height="52" rx="10" fill="#fdf7e6" stroke="#f0e2b8"/><text x="240" y="55" font-size="12" text-anchor="middle" fill="#8a6a2a">一阶微分方程</text><text x="240" y="73" font-size="11" text-anchor="middle" fill="#5e4a14">RC·du/dt + u = U</text></svg>'
      },
      formulas: [
        { name: '一阶线性微分方程（标准形）', math: '$y\'+P(x)y=Q(x)$', cond: '含 $y\'$ 和 $y$，最高一阶' },
        { name: '通解与特解', math: '通解含 $n$ 个任意常数；初始条件定出特解', cond: '$n$ 为方程的阶' }
      ],
      example: { title: '识别方程并写出初始条件', steps: ['$RC\\dfrac{du_C}{dt}+u_C=U$ 中最高是一阶导数，所以是一阶微分方程。', '若电容初始未充电，初始条件 $u_C(0)=0$。', '解出通解后代入 $t=0$ 定常数，得到满足该初始条件的特解。'], answer: '一阶微分方程；初始条件 $u_C(0)=0$' },
      mistakes: [
        { text: '把“阶数”误认成“方程中未知数的个数”，或把 $y^2$ 当成二阶。', source: '同学常见问题' },
        { text: '漏写初始条件，无法从通解确定电路的实际特解。', source: '讲义第7章 · 微分方程的概念' }
      ]
    },
    {
      id: '7-2', title: '可分离变量的微分方程', desc: '把变量各放一边，两边积分',
      tags: ['formula', 'example'], mathWhere: '高数第7章 · 可分离变量的微分方程',
      qids: [],
      problem: { text: '解 $\\dfrac{dy}{dx}=2xy$，并说明这类方程为什么叫“可分离变量”。', given: '$y>0$，初始条件 $y(0)=1$' },
      reverse: { electric: '电容放电、电流衰减的规律常可化成 $\\dfrac{dy}{dt}=ky$ 的形式。', math: '把含 $y$ 的项移到一边、含 $x$ 的项移到另一边：$\\dfrac{dy}{y}=2xdx$，两边积分。' },
      concept: {
        html: '<p><b>可分离变量方程</b>形如 $\\dfrac{dy}{dx}=f(x)g(y)$。做法是“分离—积分—消去常数”：把 $g(y)$ 移到左边、$dx$ 移到右边，得 $\\dfrac{dy}{g(y)}=f(x)dx$（或 $\\dfrac{dy}{y}=2xdx$），两边各自积分。</p><p>积分后两边都带一个常数，可以合并成一个 $C$。最后用初始条件定 $C$。注意在分离时 $g(y)=0$ 可能对应特解，别漏掉。</p>',
        fig: '<svg viewBox="0 0 320 110" role="img" aria-label="分离变量"><text x="16" y="38" font-size="13" fill="#4b6a61">dy/dx = f(x)·g(y)</text><text x="172" y="38" font-size="13" fill="#8a6a2a">→ dy/g(y) = f(x) dx</text><text x="60" y="74" font-size="13" fill="#1b8183">两边积分：∫ dy/g(y) = ∫ f(x) dx + C</text></svg>'
      },
      formulas: [
        { name: '分离变量', math: '$\\dfrac{dy}{dx}=f(x)g(y)\\Rightarrow\\dfrac{dy}{g(y)}=f(x)\\,dx$', cond: '$g(y)\\ne0$' },
        { name: '两边积分', math: '$\\int\\dfrac{dy}{g(y)}=\\int f(x)\\,dx+C$', cond: '积分后合并常数' }
      ],
      example: { title: '解 $\\dfrac{dy}{dx}=2xy$，$y(0)=1$', steps: ['分离：$\\dfrac{dy}{y}=2x\\,dx$。', '积分：$\\ln|y|=x^2+C_1$，取指数 $y=Ce^{x^2}$。', '代入 $y(0)=1$：$1=C\\cdot e^0=C$，所以 $y=e^{x^2}$。'], answer: '$y=e^{x^2}$' },
      mistakes: [
        { text: '分离变量时把 $\\dfrac{dy}{dx}$ 当成分数随意拆开，却漏了 $g(y)=0$ 的常数解。', source: '同学常见问题' },
        { text: '积分后忘记由初始条件定常数 $C$。', source: '讲义第7章 · 可分离变量方程' }
      ]
    },
    {
      id: '7-3', title: '一阶线性微分方程', desc: '标准形 $y\'+P(x)y=Q(x)$，套公式或用积分因子',
      tags: ['formula', 'example'], mathWhere: '高数第7章 · 一阶线性微分方程',
      qids: [],
      problem: { text: '解 $\\dfrac{dy}{dx}+\\dfrac{y}{x}=2$（$x>0$），并说明电路里哪类方程属于这种形式。', given: '$y\'+P(x)y=Q(x)$，$P=\\dfrac1x$，$Q=2$' },
      reverse: { electric: '电感电流或电容电压的一次线性暂态方程，归一化后就是一阶线性方程。', math: '套通解公式：$y=e^{-\\int Pdx}\\left(\\int Qe^{\\int Pdx}dx+C\\right)$，其中 $e^{\\int Pdx}$ 是积分因子。' },
      concept: {
        html: '<p><b>一阶线性微分方程</b>的标准形是 $y\'+P(x)y=Q(x)$。当 $Q=0$ 时叫齐次方程，可分离变量；当 $Q\\ne0$ 时叫非齐次，需要用通解公式或<b>积分因子</b> $\\mu=e^{\\int Pdx}$：两边乘 $\\mu$ 后左边变成 $(\\mu y)\'$，再积分。</p><p>通解公式：$y=e^{-\\int Pdx}\\left(\\int Q\\,e^{\\int Pdx}dx+C\\right)$。记忆重点是先算 $\\int Pdx$，再套整体，别把常数 $C$ 忘了。</p>',
        fig: '<svg viewBox="0 0 330 110" role="img" aria-label="积分因子"><text x="12" y="36" font-size="13" fill="#4b6a61">y′ + P y = Q</text><text x="150" y="36" font-size="13" fill="#8a6a2a">× μ = e^{∫Pdx}</text><text x="30" y="72" font-size="13" fill="#1b8183">(μ y)′ = μ Q  →  μ y = ∫ μQ dx + C</text></svg>'
      },
      formulas: [
        { name: '标准形', math: '$y\'+P(x)y=Q(x)$', cond: '$P,Q$ 为连续函数' },
        { name: '通解公式', math: '$y=e^{-\\int Pdx}\\left(\\int Q\\,e^{\\int Pdx}dx+C\\right)$', cond: '与齐次解 + 特解等价' }
      ],
      example: { title: '解 $y\'+\\dfrac{y}{x}=2$', steps: ['$P(x)=\\dfrac1x$，$\\int Pdx=\\ln x$，$e^{\\int Pdx}=x$。', '套公式：$y=\\dfrac1x\\left(\\int 2x\\,dx+C\\right)=\\dfrac1x(x^2+C)=x+\\dfrac Cx$。', '验证：$y\'+\\dfrac yx=\\left(1-\\dfrac C{x^2}\\right)+\\left(1+\\dfrac C{x^2}\\right)=2$ ✓。'], answer: '$y=x+\\dfrac Cx$' },
      mistakes: [
        { text: '没先把方程化成标准形 $y\'+Py=Q$ 就套公式。', source: '同学常见问题' },
        { text: '指数上有负号时漏掉 $e^{-\\int Pdx}$ 的负号，或把 $\\int Pdx$ 的常数也带着走。', source: '讲义第7章 · 一阶线性微分方程' }
      ]
    },
    {
      id: '7-4', title: '二阶常系数线性微分方程', desc: '特征方程定齐次解；复数法求非齐次特解',
      tags: ['concept', 'formula'], mathWhere: '高数第7章 · 二阶常系数线性微分方程',
      qids: [],
      problem: { text: 'RLC 串联回路的电容电压满足 $LC\\dfrac{d^2u_C}{dt^2}+RC\\dfrac{du_C}{dt}+u_C=0$，为什么解里会出现“振荡”与“衰减”？', given: '二阶常系数齐次方程 $ay\'\'+by\'+cy=0$' },
      reverse: { electric: '欠阻尼时电路产生衰减振荡，对应特征根为共轭复数。', math: '特征方程 $ar^2+br+c=0$ 的根 $r_1,r_2$ 决定通解形式；非齐次用待定系数/复数法求特解。' },
      concept: {
        html: '<p>二阶常系数齐次方程 $ay\'\'+by\'+cy=0$ 的解法：写<b>特征方程</b> $ar^2+br+c=0$。两根为不等实根时 $y=C_1e^{r_1x}+C_2e^{r_2x}$；重根时 $(C_1+C_2x)e^{rx}$；一对共轭复根 $r=\\alpha\\pm j\\omega$ 时 $y=e^{\\alpha x}(C_1\\cos\\omega x+C_2\\sin\\omega x)$。</p><p>共轭复根对应“振荡 + 衰减”：$\\alpha<0$ 衰减、$\\omega$ 决定振荡频率。这正是 RLC 电路欠阻尼振荡的数学来源。非齐次方程 $y\'\'+py\'+qy=f(x)$ 的通解 = 齐次通解 + 一个特解，特解可用待定系数或复数法求。</p>',
        fig: '<svg viewBox="0 0 320 120" role="img" aria-label="衰减振荡"><line x1="20" y1="70" x2="300" y2="70" stroke="#7aa69c"/><path d="M30 25 C60 25 70 110 100 110 C130 110 140 25 170 25 C200 25 210 110 240 110 C265 110 280 70 300 70" fill="none" stroke="#1b8183" stroke-width="3"/><text x="240" y="24" font-size="11" fill="#1b8183">衰减振荡</text></svg>'
      },
      formulas: [
        { name: '特征方程', math: '$ar^2+br+c=0$', cond: '对应 $ay\'\'+by\'+cy=0$' },
        { name: '三种通解', math: '实根：$C_1e^{r_1x}+C_2e^{r_2x}$；复根：$e^{\\alpha x}(C_1\\cos\\omega x+C_2\\sin\\omega x)$', cond: '重根：$(C_1+C_2x)e^{rx}$' }
      ],
      example: { title: '求 $y\'\'-4y\'+13y=0$ 的通解', steps: ['特征方程：$r^2-4r+13=0$。', '$r=\\dfrac{4\\pm\\sqrt{16-52}}{2}=2\\pm3j$，即 $\\alpha=2$，$\\omega=3$。', '共轭复根 → 通解 $y=e^{2x}(C_1\\cos3x+C_2\\sin3x)$。'], answer: '$y=e^{2x}(C_1\\cos3x+C_2\\sin3x)$' },
      mistakes: [
        { text: '把特征方程的根 $r$ 直接写进答案而不构造 $e^{rx}$，或重根时漏掉 $xe^{rx}$ 项。', source: '同学常见问题' },
        { text: '非齐次方程只写特解，忘记再加齐次通解。', source: '讲义第7章 · 二阶常系数线性方程' }
      ]
    }
  ]
},
{
  id: 'ch8', no: '08', title: '矢量', sub: '第8章 · 矢量',
  desc: '相量图、电场强度、磁感应强度——既有大小又有方向的量，运算规则要单独学。',
  points: [
    {
      id: '8-1', title: '矢量与坐标表示', desc: '大小 + 方向；用分量表示最方便',
      tags: ['concept', 'formula'], mathWhere: '高数第8章 · 矢量',
      qids: [],
      problem: { text: '（同学“盛贤”的问题）画相量图时，怎么把 $u=10\\angle30^\\circ$ 的电压画成矢量？它的大小和方向各是哪个？', given: '相量 $U=10\\angle30^\\circ$，以初相为角度' },
      reverse: { electric: '相量图用有向线段表示正弦量：长度=模（有效值），方向=初相角。', math: '矢量既有大小又有方向；在平面直角坐标系中可用分量表示 $\\vec A=A_x\\vec i+A_y\\vec j$。' },
      concept: {
        html: '<p><b>标量</b>只有大小（温度、电阻）；<b>矢量</b>既有大小又有方向（力、电场强度、速度）。矢量用带箭头的字母或粗体表示，几何上画成一带有方向的线段。</p><p>在平面直角坐标系里，矢量 $\\vec A$ 可写成 $\\vec A=A_x\\vec i+A_y\\vec j$，其中 $A_x=A\\cos\\theta$、$A_y=A\\sin\\theta$，模 $A=\\sqrt{A_x^2+A_y^2}$，方向角 $\\theta=\\arctan(A_y/A_x)$。相量图上横轴画的是实轴（$\\cos$ 分量），纵轴画虚轴（$\\sin$ 分量），正好一一对应。</p>',
        fig: '<svg viewBox="0 0 280 140" role="img" aria-label="矢量坐标表示"><line x1="30" y1="100" x2="240" y2="100" stroke="#7aa69c"/><line x1="60" y1="15" x2="60" y2="125" stroke="#7aa69c"/><line x1="60" y1="100" x2="170" y2="35" stroke="#1b8183" stroke-width="2.5"/><path d="M164 35 L172 35 L170 43" fill="none" stroke="#1b8183" stroke-width="2"/><text x="175" y="32" font-size="11" fill="#1b8183">A</text><text x="118" y="95" font-size="11" fill="#6a847c">Aₓ</text><text x="48" y="62" font-size="11" fill="#6a847c">Aᵧ</text></svg>'
      },
      formulas: [
        { name: '分量表示', math: '$\\vec A=A_x\\vec i+A_y\\vec j$', cond: '$\\vec i,\\vec j$ 为单位矢量' },
        { name: '模与方向', math: '$A=\\sqrt{A_x^2+A_y^2},\\quad \\theta=\\arctan\\dfrac{A_y}{A_x}$', cond: '方向按象限确定' }
      ],
      example: { title: '把 $10\\angle30^\\circ$ 写成分量', steps: ['$A_x=10\\cos30^\\circ=10\\times\\dfrac{\\sqrt3}{2}\\approx8.66$。', '$A_y=10\\sin30^\\circ=10\\times\\dfrac12=5$。', '矢量表示：$\\vec A=8.66\\vec i+5\\vec j$，模为 10，方向 $30^\\circ$。'], answer: '$\\vec A\\approx8.66\\vec i+5\\vec j$' },
      mistakes: [
        { text: '把矢量相加当成标量相加，只加模不管方向。', source: '同学常见问题' },
        { text: '分量与模、方向角之间换算出错（正余弦用反）。', source: '讲义第8章 · 矢量的表示' }
      ]
    },
    {
      id: '8-2', title: '矢量的运算', desc: '加减用平行四边形，数量积与矢量积有专门公式',
      tags: ['formula', 'example'], mathWhere: '高数第8章 · 矢量的计算法则',
      qids: [],
      problem: { text: '两个矢量 $\\vec A$、$\\vec B$ 相加怎么画？数量积 $\\vec A\\cdot\\vec B$ 在电工里对应什么物理量？', given: '$\\vec A$、$\\vec B$ 的夹角为 $\\theta$' },
      reverse: { electric: '交流电路的有功功率 $P=UI\\cos\\varphi$ 就是电压电流“相位差的角度余弦”，对应数量积的形式。', math: '矢量加减满足交换律、结合律（三角形/平行四边形法则）；数量积 $\\vec A\\cdot\\vec B=AB\\cos\\theta$；矢量积 $|\\vec A\\times\\vec B|=AB\\sin\\theta$。' },
      concept: {
        html: '<p><b>加减法</b>：把矢量首尾相接（三角形法则）或作平行四边形；减法 $\\vec A-\\vec B=\\vec A+(-\\vec B)$。分量运算最简单：对应分量分别相加减。</p><p><b>数量积（点积）</b> $\\vec A\\cdot\\vec B=AB\\cos\\theta=A_xB_x+A_yB_y$，结果是一个<b>数</b>，反映“方向一致的程度”。<b>矢量积（叉积）</b> $\\vec A\\times\\vec B$ 的大小为 $AB\\sin\\theta$，方向按右手螺旋定则，结果还是一个矢量。电学里功率因数 $\\cos\\varphi$ 就是点积里 $\\cos\\theta$ 的来源。</p>',
        fig: '<svg viewBox="0 0 320 120" role="img" aria-label="矢量加减"><line x1="40" y1="90" x2="150" y2="90" stroke="#1b8183" stroke-width="2.5"/><line x1="40" y1="90" x2="100" y2="30" stroke="#c5692a" stroke-width="2.5"/><line x1="100" y1="30" x2="210" y2="30" stroke="#1b8183" stroke-width="2.5"/><line x1="40" y1="90" x2="210" y2="30" stroke="#8a5a12" stroke-width="2.5" stroke-dasharray="6 3"/><text x="120" y="16" font-size="11" fill="#8a5a12">A+B</text><text x="250" y="85" font-size="12" fill="#4b6a61">A·B = AB cosθ</text></svg>'
      },
      formulas: [
        { name: '数量积', math: '$\\vec A\\cdot\\vec B=AB\\cos\\theta=A_xB_x+A_yB_y$', cond: '结果是标量' },
        { name: '矢量积', math: '$|\\vec A\\times\\vec B|=AB\\sin\\theta$', cond: '方向由右手定则确定' }
      ],
      example: { title: '已知 $|\\vec A|=5$、$|\\vec B|=4$，夹角 $60^\\circ$，求数量积与叉积大小', steps: ['$\\vec A\\cdot\\vec B=5\\times4\\times\\cos60^\\circ=20\\times0.5=10$。', '$|\\vec A\\times\\vec B|=5\\times4\\times\\sin60^\\circ=20\\times\\dfrac{\\sqrt3}{2}\\approx17.32$。', '数量积为 10（标量），叉积大小约 17.32（矢量，有方向）。'], answer: '$\\vec A\\cdot\\vec B=10$，$|\\vec A\\times\\vec B|\\approx17.32$' },
      mistakes: [
        { text: '把点积结果当矢量，或把叉积结果当标量。', source: '同学常见问题' },
        { text: '点积用 $\\sin\\theta$、叉积用 $\\cos\\theta$，三角函数用反。', source: '讲义第8章 · 矢量的计算法则' }
      ]
    },
    {
      id: '8-3', title: '矢量的微分与梯度', desc: '矢量函数的导数；标量场中最快增长的方向',
      tags: ['concept', 'formula'], mathWhere: '高数第8章 · 矢量的微分、标量的梯度',
      qids: [],
      problem: { text: '（同学“廖鹏超”的问题）为什么电场强度矢量场里还要研究“梯度”？它和普通求导有什么不同？', given: '标量场 $u(x,y,z)$，梯度 $\\nabla u$' },
      reverse: { electric: '电场强度 $\\vec E=-\\nabla\\varphi$（电位梯度）；磁场、电流密度都是矢量场。', math: '矢量函数的导数 = 各分量分别求导；梯度 $\\nabla u=\\left(\\dfrac{\\partial u}{\\partial x},\\dfrac{\\partial u}{\\partial y},\\dfrac{\\partial u}{\\partial z}\\right)$ 是指向增长最快方向的矢量。' },
      concept: {
        html: '<p><b>矢量的微分</b>：若矢量 $\\vec A(t)=A_x(t)\\vec i+A_y(t)\\vec j+A_z(t)\\vec k$，则 $\\dfrac{d\\vec A}{dt}=\\dfrac{dA_x}{dt}\\vec i+\\dfrac{dA_y}{dt}\\vec j+\\dfrac{dA_z}{dt}\\vec k$，就是把每个分量分别求导。</p><p><b>标量场的梯度</b> $\\nabla u$ 是一个矢量：它指向函数 $u$ 增长最快的方向，大小是这个方向上的最大变化率（方向导数最大值）。分量形式 $\\nabla u=\\left(\\dfrac{\\partial u}{\\partial x},\\dfrac{\\partial u}{\\partial y},\\dfrac{\\partial u}{\\partial z}\\right)$。电势 $\\varphi$ 的梯度取负就是电场强度，所以“沿电场线方向电势降低”。</p>',
        fig: '<svg viewBox="0 0 320 120" role="img" aria-label="等势面与梯度"><ellipse cx="120" cy="62" rx="86" ry="34" fill="none" stroke="#cfe3dc" stroke-dasharray="4 3"/><ellipse cx="120" cy="62" rx="56" ry="22" fill="none" stroke="#93c2bd" stroke-dasharray="4 3"/><line x1="120" y1="62" x2="228" y2="38" stroke="#1b8183" stroke-width="2.5"/><text x="232" y="34" font-size="11" fill="#1b8183">∇u</text><text x="40" y="110" font-size="11" fill="#6a847c">等势线（与 ∇u 垂直）</text></svg>'
      },
      formulas: [
        { name: '矢量求导', math: '$\\dfrac{d\\vec A}{dt}=\\dfrac{dA_x}{dt}\\vec i+\\dfrac{dA_y}{dt}\\vec j+\\dfrac{dA_z}{dt}\\vec k$', cond: '各分量分别求导' },
        { name: '梯度', math: '$\\nabla u=\\left(\\dfrac{\\partial u}{\\partial x},\\dfrac{\\partial u}{\\partial y},\\dfrac{\\partial u}{\\partial z}\\right)$', cond: '指向增长最快方向' }
      ],
      example: { title: '求 $u=x^2+y^2$ 在点 $(3,4)$ 的梯度', steps: ['$\\dfrac{\\partial u}{\\partial x}=2x$，$\\dfrac{\\partial u}{\\partial y}=2y$。', '代入 $(3,4)$：$\\nabla u=(6,8)$。', '模为 $\\sqrt{36+64}=10$，方向为 $(0.6,0.8)$；大小 10 就是该点最大增长速率。'], answer: '$\\nabla u=(6,8)$，最大变化率 10' },
      mistakes: [
        { text: '把梯度当标量，忘记它是有方向的矢量。', source: '同学“廖鹏超”提问' },
        { text: '矢量函数的导数不按分量求，或求梯度时把偏导和全微分混用。', source: '讲义第8章 · 矢量的微分' }
      ]
    }
  ]
},
{
  id: 'ch9', no: '09', title: '傅立叶级数', sub: '第9章 · 傅立叶级数',
  desc: '任何周期波形都能拆成“直流 + 基波 + 各次谐波”——非正弦交流电的数学工具。',
  points: [
    {
      id: '9-1', title: '非正弦周期量与谐波', desc: '方波、三角波都能由正弦波叠加而成',
      tags: ['concept', 'formula'], mathWhere: '高数第9章 · 非正弦周期性电流和电压',
      qids: [],
      problem: { text: '（同学“盛贤”的问题）方波不是正弦波，为什么也能用谐波来算？它的周期怎么理解？', given: '非正弦周期信号 $f(t)$，周期 $T$，基波角频率 $\\omega=2\\pi/T$' },
      reverse: { electric: '非正弦交流电（方波、三角波、整流波形）由基波和各次谐波组成。', math: '傅立叶级数把周期函数分解为常数 + 正弦/余弦级数；周期函数的周期性决定了所有谐波都是基频的整数倍。' },
      concept: {
        html: '<p>电工中遇到的周期波形不只是正弦：方波、锯齿波、三角波、整流后的脉动波形都是<b>非正弦周期量</b>。它们在工程上都可以看成“频率为基频整数倍的正弦波叠加”。</p><p>频率为 $\\omega$ 的分量叫<b>基波（一次谐波）</b>，$2\\omega$ 叫二次谐波，依此类推。因为原本波形周期是 $T$，叠加的正弦波频率必须是 $1/T$ 的整数倍，否则合起来在原周期内不会重复——这就是“谐波频率一定是基频整数倍”的原因。</p>',
        fig: '<svg viewBox="0 0 320 120" role="img" aria-label="基波与谐波叠加"><line x1="20" y1="95" x2="300" y2="95" stroke="#7aa69c"/><path d="M30 60 C70 10 110 10 150 60 C190 110 230 110 270 60" fill="none" stroke="#93c2bd" stroke-width="2" stroke-dasharray="4 3"/><path d="M30 60 C55 15 80 15 105 60 C130 105 155 105 180 60 C205 15 230 15 255 60" fill="none" stroke="#c5692a" stroke-width="2"/><path d="M30 60 C60 20 90 20 120 60 C135 80 150 80 165 60 C195 20 225 20 255 60" fill="none" stroke="#1b8183" stroke-width="3"/></svg>'
      },
      formulas: [
        { name: '基波与周期', math: '$\\omega=\\dfrac{2\\pi}{T},\\quad f=\\dfrac1T$', cond: '谐波频率 $=k\\omega$，$k$ 为整数' },
        { name: '谐波分解思想', math: '$f(t)=A_0+\\sum_{k=1}^{\\infty}A_{km}\\sin(k\\omega t+\\varphi_k)$', cond: '周期为 $T$ 的非正弦量' }
      ],
      example: { title: '判断一个波形含哪些谐波', steps: ['方波（关于原点对称的奇函数）周期 $T$，只含 $\\sin$ 的奇次谐波：$1\\omega,3\\omega,5\\omega,\\dots$。', '基波系数最大，高次谐波幅值依次减小（约按 $1/k$ 衰减）。', '如果波形上下对称（$f(t+T/2)=-f(t)$），则偶次谐波为 0，只剩直流和奇次谐波。'], answer: '方波只含直流与奇次正弦谐波（偶次谐波为 0）' },
      mistakes: [
        { text: '把非正弦量的周期理解成“最长那个正弦分量的周期”。', source: '同学“盛贤”提问（傅立叶周期性）' },
        { text: '谐波频率取成任意数，而不是基频的整数倍。', source: '讲义第9章 · 傅立叶级数' }
      ]
    },
    {
      id: '9-2', title: '傅立叶级数定义与系数', desc: '直流分量、正弦与余弦系数怎么算',
      tags: ['formula', 'example'], mathWhere: '高数第9章 · 傅立叶级数',
      qids: [],
      problem: { text: '（同学“廖鹏超”“盛贤”的问题）傅立叶级数的系数 $a_0$、$a_k$、$b_k$ 的积分公式每一项是什么意思？', given: '定义在 $[0,2\\pi]$ 或一个周期 $T$ 上的函数 $f(t)$' },
      reverse: { electric: '求各次谐波幅值与相位，从而求出非正弦量的有效值。', math: '利用三角函数的正交性，把级数乘以 $\\sin(k\\omega t)$ 或 $\\cos(k\\omega t)$ 后在整周期上积分，其余项积分为 0。' },
      concept: {
        html: '<p>傅立叶级数把一个周期函数写成 $f(t)=a_0+\\sum_{k=1}^{\\infty}(a_k\\cos k\\omega t+b_k\\sin k\\omega t)$。其中 $a_0$ 是<b>直流分量</b>（一周期平均值）；$a_k$、$b_k$ 分别是第 $k$ 次谐波的余弦、正弦系数。</p><p>系数的求法靠“正交性”：$\\sin mx$、$\\cos nx$ 不同次在一个周期内的积分都为 0，只有同次的积分不为 0。因此分别乘 $\\sin(k\\omega t)$、$\\cos(k\\omega t)$ 再积分，就能把想要的那一项“筛”出来。$a_0=\\dfrac1T\\int_0^Tfdt$，$a_k=\\dfrac2T\\int_0^Tf\\cos k\\omega t\\,dt$，$b_k=\\dfrac2T\\int_0^Tf\\sin k\\omega t\\,dt$。</p>',
        fig: '<svg viewBox="0 0 330 120" role="img" aria-label="傅立叶系数"><rect x="14" y="24" width="140" height="62" rx="9" fill="#eef8f4" stroke="#cfe7de"/><text x="84" y="50" font-size="12" text-anchor="middle" fill="#1b8183">常数项 a₀</text><text x="84" y="70" font-size="11" text-anchor="middle" fill="#4b6a61">一周期平均值（直流）</text><rect x="174" y="24" width="142" height="62" rx="9" fill="#fdf7e6" stroke="#f0e2b8"/><text x="245" y="50" font-size="12" text-anchor="middle" fill="#8a6a2a">a_k 、b_k</text><text x="245" y="70" font-size="11" text-anchor="middle" fill="#5e4a14">第 k 次谐波幅值</text></svg>'
      },
      formulas: [
        { name: '直流分量', math: '$a_0=\\dfrac1T\\int_0^T f(t)\\,dt$', cond: '一周期内的平均值' },
        { name: '正弦、余弦系数', math: '$a_k=\\dfrac2T\\int_0^Tf(t)\\cos k\\omega t\\,dt,\\quad b_k=\\dfrac2T\\int_0^Tf(t)\\sin k\\omega t\\,dt$', cond: '$k=1,2,\\dots$' }
      ],
      example: { title: '求 $f(t)$ 为方波（$0\\le t<\\pi$ 时 $f=1$，$\\pi\\le t<2\\pi$ 时 $f=-1$）的 $a_0$ 与 $b_1$', steps: ['$a_0=\\dfrac1{2\\pi}\\left[\\int_0^\\pi1\\,dt+\\int_\\pi^{2\\pi}(-1)\\,dt\\right]=\\dfrac1{2\\pi}(\\pi-\\pi)=0$。', '$b_1=\\dfrac1\\pi\\left[\\int_0^\\pi1\\cdot\\sin t\\,dt+\\int_\\pi^{2\\pi}(-1)\\sin t\\,dt\\right]=\\dfrac1\\pi(2+2)=\\dfrac4\\pi$。', '所以基波分量幅值约 $\\dfrac4\\pi\\approx1.27$，且奇次谐波都存在、偶次为 0。'], answer: '$a_0=0$，$b_1=\\dfrac4\\pi\\approx1.27$' },
      mistakes: [
        { text: '把 $a_0$ 直接当成第一项的正弦幅值，或漏掉因子 $2/T$。', source: '同学“盛贤”提问（如何计算傅立叶级数）' },
        { text: '积分区间与周期不匹配（比如用 $[0,T]$ 却把 $\\omega=1$ 代入）。', source: '讲义第9章 · 傅立叶级数' }
      ]
    },
    {
      id: '9-3', title: '对称波形的谐波分析', desc: '奇函数、偶函数、半波对称——直接少算一半系数',
      tags: ['concept', 'formula'], mathWhere: '高数第9章 · 典型波形的谐波分析',
      qids: ['函数奇偶性的判断'],
      problem: { text: '为什么奇函数波形没有余弦项，偶函数波形没有正弦项？什么是对称波（半波对称）？', given: '周期波形 $f(t)$，可能满足 $f(-t)=\\pm f(t)$ 或 $f(t+T/2)=-f(t)$' },
      reverse: { electric: '变压器、整流、交流电的波形对称性决定了它含哪些次谐波。', math: '奇函数 → $b_k$ 保留、$a_k=0$；偶函数 → $a_k$ 保留、$b_k=0$；半波对称（$f(t+T/2)=-f(t)$）→ 偶次谐波为 0，直流为 0。' },
      concept: {
        html: '<p><b>奇函数波</b>（$f(-t)=-f(t)$）：$\\cos$ 是偶函数，与奇函数相乘在一个周期内积分为 0，所以余弦项系数 $a_k=0$，只含正弦项。</p><p><b>偶函数波</b>（$f(-t)=f(t)$）：$\\sin$ 是奇函数，积分也为 0，所以只含余弦项（$b_k=0$）。</p><p><b>对称波（半波对称）</b>：$f(t+\\dfrac T2)=-f(t)$，即后半周期与前半周期上下相反。此时直流分量为 0，且偶次谐波项相消为 0，只保留奇次谐波。记住这三种关系，能省掉一半以上的积分计算。</p>',
        fig: '<svg viewBox="0 0 320 120" role="img" aria-label="对称波形"><line x1="20" y1="60" x2="300" y2="60" stroke="#7aa69c"/><path d="M40 20 L110 100 L180 20 L250 100" fill="none" stroke="#1b8183" stroke-width="3"/><line x1="215" y1="16" x2="215" y2="104" stroke="#c5692a" stroke-dasharray="3 3"/><text x="150" y="18" font-size="11" fill="#c5692a">半波对称：后半周期相反</text></svg>'
      },
      formulas: [
        { name: '奇函数波', math: '$f(-t)=-f(t)\\Rightarrow a_k=0$', cond: '只含正弦项' },
        { name: '偶函数波与对称波', math: '$f(-t)=f(t)\\Rightarrow b_k=0;\\quad f(t+\\dfrac T2)=-f(t)\\Rightarrow a_0=0,\\;a_{2k}=b_{2k}=0$', cond: '只留奇次谐波' }
      ],
      example: { title: '判断一个奇函数方波的谐波成分', steps: ['波形是奇函数：$f(-t)=-f(t)$，所以所有余弦系数 $a_k=0$（含 $a_0=0$）。', '再看是否满足半波对称：$f(t+\\dfrac T2)=-f(t)$ 成立，偶次谐波也为 0。', '结果只剩 $\\sin$ 的奇次谐波：$1\\omega,3\\omega,5\\omega,\\dots$。'], answer: '只含奇次正弦谐波，直流与余弦项为 0' },
      mistakes: [
        { text: '不验证对称条件就直接说偶次谐波为 0。', source: '同学常见问题' },
        { text: '把“奇函数”和“奇次谐波”混为一谈：一个是波形的对称性，一个是谐波次数。', source: '讲义第9章 · 典型波形的谐波分析' }
      ]
    },
    {
      id: '9-4', title: '傅立叶级数在电工中的应用', desc: '非正弦量的有效值、平均功率与各次谐波的关系',
      tags: ['formula', 'example'], mathWhere: '高数第9章 · 傅立叶级数在电工中的应用',
      qids: [],
      problem: { text: '（同学“廖鹏超”“户为鑫”的问题）非正弦周期电流的有效值怎么算？为什么既能用积分公式，也能用各次谐波幅值来算？', given: '电流 $i(t)=I_0+\\sum I_{km}\\sin(k\\omega t+\\varphi_k)$' },
      reverse: { electric: '非正弦周期电流的有效值由各次谐波有效值平方和再开方；平均功率为各次谐波功率之和。', math: '把级数代入 $I=\\sqrt{\\dfrac1T\\int_0^Ti^2dt}$，利用三角函数的正交性，交叉项积分为 0，只剩平方项。' },
      concept: {
        html: '<p><b>有效值</b>：把 $i(t)=I_0+\\sum I_{km}\\sin(k\\omega t+\\varphi_k)$ 代入定义式 $I=\\sqrt{\\dfrac1T\\int_0^Ti^2dt}$。因为不同频率的正弦项在整周期内正交（乘积积分为 0），交叉项全消掉，只剩直流和各项平方的平均值：</p><p>$I=\\sqrt{I_0^2+\\sum\\dfrac{I_{km}^2}{2}}=\\sqrt{I_0^2+I_1^2+I_2^2+\\cdots}$，其中 $I_k=\\dfrac{I_{km}}{\\sqrt2}$ 是第 $k$ 次谐波的有效值。物理意义：高次谐波对有效值也有贡献（按平方叠加），不能忽略。</p>',
        fig: '<svg viewBox="0 0 320 120" role="img" aria-label="有效值平方叠加"><line x1="20" y1="95" x2="300" y2="95" stroke="#7aa69c"/><rect x="40" y="30" width="60" height="65" fill="#1b8183" opacity="0.7"/><rect x="100" y="55" width="60" height="40" fill="#c5692a" opacity="0.7"/><rect x="160" y="70" width="60" height="25" fill="#8a5a12" opacity="0.7"/><rect x="220" y="80" width="60" height="15" fill="#93c2bd" opacity="0.7"/><text x="70" y="24" font-size="11" fill="#6a847c">I₀²</text><text x="130" y="48" font-size="11" fill="#6a847c">I₁²</text><text x="190" y="62" font-size="11" fill="#6a847c">I₂²</text></svg>'
      },
      formulas: [
        { name: '非正弦有效值', math: '$I=\\sqrt{I_0^2+I_1^2+I_2^2+\\cdots}$', cond: '$I_k=I_{km}/\\sqrt2$' },
        { name: '平均功率', math: '$P=U_0I_0+\\sum U_kI_k\\cos\\varphi_k$', cond: '各次谐波分别计算后相加' }
      ],
      example: { title: '已知 $i=5+10\\sin\\omega t+5\\sin3\\omega t\\,\\text{A}$，求有效值', steps: ['直流 $I_0=5\\,\\text{A}$。', '基波有效值 $I_1=10/\\sqrt2=5\\sqrt2\\approx7.07\\,\\text{A}$；三次谐波 $I_3=5/\\sqrt2\\approx3.54\\,\\text{A}$。', '$I=\\sqrt{5^2+(5\\sqrt2)^2+(5/\\sqrt2)^2}=\\sqrt{25+50+12.5}=\\sqrt{87.5}\\approx9.35\\,\\text{A}$。'], answer: '$I\\approx9.35\\,\\text{A}$（不是 $5+7.07+3.54$ 的简单相加）' },
      mistakes: [
        { text: '有效值直接把各谐波有效值相加，或者只取基波而忽略高次谐波。', source: '同学“廖鹏超”提问（非正弦有效值）' },
        { text: '平均功率里不同次谐波的电压电流交叉相乘，误以为也有功率。', source: '讲义第9章 · 电工中的应用' }
      ]
    }
  ]
}
);
