import { Link } from 'react-router-dom';

const features = [
  { icon: '🤖', title: 'AI驱动开发', desc: '基于最新大语言模型，根据您的描述自动生成完整游戏代码和逻辑' },
  { icon: '⚡', title: '极速迭代', desc: '从想法到可玩原型只需几分钟，大幅缩短游戏开发周期' },
  { icon: '🎨', title: '智能资产生成', desc: 'AI自动创建游戏角色、场景、道具等2D/3D资产素材' },
  { icon: '🔧', title: '零配置环境', desc: '云端开发环境，无需安装任何软件，打开浏览器即可开始创作' },
  { icon: '📊', title: '数据分析洞察', desc: 'AI分析玩家行为数据，提供游戏优化和变现建议' },
  { icon: '🌍', title: '一键发布', desc: '支持多平台导出，轻松发布到Web、移动端和桌面端' },
];

const tools = [
  { icon: '🎮', name: '游戏生成器', desc: '用自然语言描述，一键生成游戏' },
  { icon: '🎨', name: '资产创建器', desc: '自动生成角色、场景、道具' },
  { icon: '💻', name: '代码助手', desc: '智能补全、Bug修复、优化' },
  { icon: '🗺️', name: '关卡设计器', desc: '自动生成关卡布局' },
  { icon: '📖', name: '剧情生成器', desc: '生成剧情和对话树' },
  { icon: '⚖️', name: '平衡分析器', desc: '分析数值平衡' },
];

const testimonials = [
  { name: '张明', role: '独立游戏开发者', text: 'GameSpark 让我这个不会编程的人也能做出自己的游戏，太神奇了！', avatar: '👨‍💻' },
  { name: '李婷', role: '游戏设计师', text: '关卡设计器节省了我大量时间，现在可以专注于创意而不是重复劳动。', avatar: '👩‍🎨' },
  { name: '王浩', role: '创业公司CTO', text: '企业版的API接入非常方便，我们把AI能力集成到了自己的工作流中。', avatar: '🧑‍💼' },
];

export default function Home() {
  return (
    <div>
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4 overflow-hidden">
        {/* 背景装饰 */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary-600/20 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-600/20 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto text-center">
          <div className="animate-fade-in">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-500/10 border border-primary-500/20 text-primary-300 text-sm mb-8">
              🚀 GameSpark 2.0 正式发布
            </div>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold leading-tight mb-6 animate-fade-in">
            用 <span className="gradient-text">AI</span> 创造
            <br />
            令人惊叹的<span className="gradient-text">游戏</span>
          </h1>

          <p className="text-lg sm:text-xl text-dark-400 max-w-2xl mx-auto mb-10 animate-fade-in">
            GameSpark 是下一代AI驱动的游戏开发SaaS平台。
            无论您是独立开发者还是大型工作室，都能在这里找到加速游戏创作的工具。
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in">
            <Link to="/register" className="btn-primary text-lg !px-8 !py-4 w-full sm:w-auto">
              免费开始使用 →
            </Link>
            <Link to="/pricing" className="btn-outline text-lg !px-8 !py-4 w-full sm:w-auto">
              查看定价方案
            </Link>
          </div>

          {/* 统计数据 */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16 animate-fade-in">
            {[
              { value: '10,000+', label: '活跃开发者' },
              { value: '50万+', label: '游戏已创建' },
              { value: '99.9%', label: '服务可用性' },
              { value: '4.9/5', label: '用户评分' },
            ].map((stat, i) => (
              <div key={i} className="glass-card p-6">
                <div className="text-2xl sm:text-3xl font-bold gradient-text">{stat.value}</div>
                <div className="text-dark-400 text-sm mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              为什么选择 <span className="gradient-text">GameSpark</span>？
            </h2>
            <p className="text-dark-400 text-lg max-w-2xl mx-auto">
              我们提供完整的AI驱动游戏开发工具链，覆盖从创意到发布的全流程
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <div
                key={i}
                className="glass-card p-8 hover:border-primary-500/30 transition-all duration-300 hover:-translate-y-1 group"
              >
                <div className="text-4xl mb-4 group-hover:animate-bounce">{feature.icon}</div>
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-dark-400 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Tools Showcase */}
      <section id="tools" className="py-20 px-4 bg-dark-900/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              强大的 <span className="gradient-text">AI 工具箱</span>
            </h2>
            <p className="text-dark-400 text-lg">
              六款核心AI工具，满足游戏开发各个环节的需求
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {tools.map((tool, i) => (
              <div
                key={i}
                className="glass-card p-6 hover:shadow-lg hover:shadow-primary-500/10 transition-all duration-300 cursor-pointer group"
              >
                <div className="flex items-center gap-4 mb-4">
                  <span className="text-3xl group-hover:scale-110 transition-transform">{tool.icon}</span>
                  <h3 className="text-lg font-semibold">{tool.name}</h3>
                </div>
                <p className="text-dark-400">{tool.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              三步开始您的<span className="gradient-text">游戏创作</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: '01', icon: '📝', title: '描述您的想法', desc: '用自然语言描述您想要的游戏类型、风格和玩法' },
              { step: '02', icon: '🤖', title: 'AI 自动生成', desc: '我们的AI引擎自动生成游戏代码、资产和关卡设计' },
              { step: '03', icon: '🚀', title: '发布与分享', desc: '一键发布到多平台，分享给全世界的玩家' },
            ].map((item, i) => (
              <div key={i} className="text-center relative">
                <div className="text-6xl mb-4">{item.icon}</div>
                <div className="text-5xl font-bold text-dark-700 mb-4">{item.step}</div>
                <h3 className="text-xl font-semibold mb-3">{item.title}</h3>
                <p className="text-dark-400">{item.desc}</p>
                {i < 2 && (
                  <div className="hidden md:block absolute top-20 -right-4 text-dark-600 text-2xl">→</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-4 bg-dark-900/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              开发者的<span className="gradient-text">真实评价</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((item, i) => (
              <div key={i} className="glass-card p-8">
                <div className="text-4xl mb-4">{item.avatar}</div>
                <p className="text-dark-300 leading-relaxed mb-6 italic">"{item.text}"</p>
                <div>
                  <div className="font-semibold">{item.name}</div>
                  <div className="text-dark-500 text-sm">{item.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="glass-card p-12 relative overflow-hidden">
            <div className="absolute -top-20 -right-20 w-40 h-40 bg-primary-600/20 rounded-full blur-2xl" />
            <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-purple-600/20 rounded-full blur-2xl" />
            <div className="relative">
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                准备好开始了吗？
              </h2>
              <p className="text-dark-400 text-lg mb-8 max-w-lg mx-auto">
                加入10,000+开发者，用AI加速您的游戏开发之旅。免费注册，立即体验。
              </p>
              <Link to="/register" className="btn-primary text-lg !px-10 !py-4 inline-block animate-glow">
                免费注册，开始创作 🚀
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
