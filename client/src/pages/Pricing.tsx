import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const plans = [
  {
    id: 'free',
    name: '免费版',
    price: 0,
    period: '永久免费',
    description: '适合体验AI游戏开发的初学者',
    features: [
      '基础AI助手',
      '每月10次生成',
      '社区支持',
      '1个项目',
      'Web导出',
      '基础模板库',
    ],
    highlighted: false,
    cta: '免费开始',
    color: 'from-dark-600 to-dark-500',
  },
  {
    id: 'pro',
    name: '专业版',
    price: 99,
    period: '/月',
    description: '适合独立开发者和自由职业者',
    features: [
      '高级AI模型',
      '每月500次生成',
      '优先支持',
      '无限项目',
      '代码导出',
      '自定义资产',
      '高级模板库',
      '性能分析工具',
    ],
    highlighted: true,
    cta: '订阅专业版',
    color: 'from-primary-600 to-primary-500',
    badge: '最受欢迎',
  },
  {
    id: 'enterprise',
    name: '企业版',
    price: 299,
    period: '/月',
    description: '适合游戏工作室和企业团队',
    features: [
      '专属AI模型',
      '无限次生成',
      '7x24专属支持',
      '无限项目',
      'API接入',
      '团队协作',
      '私有部署',
      'SSO单点登录',
      'SLA保障',
    ],
    highlighted: false,
    cta: '联系销售',
    color: 'from-purple-600 to-purple-500',
  },
];

export default function Pricing() {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleSubscribe = (planId: string) => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login?redirect=pricing');
      return;
    }
    setSelectedPlan(planId);
    // 模拟支付
    setTimeout(() => {
      alert(`✅ 成功订阅 ${plans.find(p => p.id === planId)?.name}！\n您现在可以前往仪表盘使用全部功能。`);
      navigate('/dashboard');
    }, 800);
  };

  const getPrice = (basePrice: number) => {
    if (billingCycle === 'yearly') {
      return Math.round(basePrice * 0.8); // 年付8折
    }
    return basePrice;
  };

  return (
    <div className="pt-24 pb-20 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4">
            选择适合您的<span className="gradient-text">方案</span>
          </h1>
          <p className="text-dark-400 text-lg max-w-2xl mx-auto">
            无论您是个人开发者还是企业团队，都能找到合适的方案
          </p>
        </div>

        {/* 计费周期切换 */}
        <div className="flex justify-center mb-12">
          <div className="glass-card p-1 flex rounded-xl">
            <button
              onClick={() => setBillingCycle('monthly')}
              className={`px-6 py-2 rounded-lg text-sm font-medium transition-all ${
                billingCycle === 'monthly' ? 'bg-primary-600 text-white' : 'text-dark-400'
              }`}
            >
              月付
            </button>
            <button
              onClick={() => setBillingCycle('yearly')}
              className={`px-6 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
                billingCycle === 'yearly' ? 'bg-primary-600 text-white' : 'text-dark-400'
              }`}
            >
              年付
              <span className="text-xs bg-green-500/20 text-green-400 px-2 py-0.5 rounded-full">省20%</span>
            </button>
          </div>
        </div>

        {/* 计划卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`glass-card p-8 relative flex flex-col transition-all duration-300 hover:-translate-y-2 ${
                plan.highlighted ? 'border-primary-500/50 ring-2 ring-primary-500/20 scale-[1.02]' : ''
              }`}
            >
              {/* 徽章 */}
              {plan.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-gradient-to-r from-primary-600 to-primary-500 text-white text-xs font-semibold rounded-full">
                  {plan.badge}
                </div>
              )}

              {/* 计划名 */}
              <h3 className="text-xl font-bold mb-1">{plan.name}</h3>
              <p className="text-dark-400 text-sm mb-6">{plan.description}</p>

              {/* 价格 */}
              <div className="mb-6">
                {plan.price === 0 ? (
                  <div className="text-4xl font-bold">免费</div>
                ) : (
                  <div className="flex items-baseline gap-1">
                    <span className="text-dark-400">¥</span>
                    <span className="text-4xl font-bold">{getPrice(plan.price)}</span>
                    <span className="text-dark-400">{billingCycle === 'yearly' ? '/月(年付)' : plan.period}</span>
                  </div>
                )}
                {billingCycle === 'yearly' && plan.price > 0 && (
                  <div className="text-dark-500 text-sm line-through mt-1">¥{plan.price}/月(月付)</div>
                )}
              </div>

              {/* 功能列表 */}
              <ul className="space-y-3 mb-8 flex-1">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm">
                    <span className="text-green-400 flex-shrink-0">✓</span>
                    <span className="text-dark-300">{feature}</span>
                  </li>
                ))}
              </ul>

              {/* CTA按钮 */}
              <button
                onClick={() => handleSubscribe(plan.id)}
                className={`w-full py-3 rounded-xl font-semibold transition-all duration-300 ${
                  plan.highlighted
                    ? 'bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-500 hover:to-primary-400 text-white shadow-lg shadow-primary-500/25'
                    : plan.price === 0
                    ? 'btn-outline'
                    : 'btn-outline'
                } ${selectedPlan === plan.id ? 'opacity-50 cursor-wait' : ''}`}
                disabled={selectedPlan === plan.id}
              >
                {selectedPlan === plan.id ? '处理中...' : plan.cta}
              </button>
            </div>
          ))}
        </div>

        {/* FAQ */}
        <div className="mt-20 max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-8">常见问题</h2>
          <div className="space-y-4">
            {[
              { q: '可以随时更换套餐吗？', a: '当然！您可以随时升级或降级您的套餐，更改将在下一个计费周期生效。' },
              { q: '是否支持退款？', a: '我们提供7天无理由退款保障。如果您不满意，可在购买后7天内申请全额退款。' },
              { q: '免费版有什么限制？', a: '免费版每月提供10次AI生成额度，支持1个项目，适合您体验平台的核心功能。' },
              { q: '企业版支持定制吗？', a: '是的，企业版支持专属AI模型训练、私有部署和定制化集成。请联系我们了解更多。' },
            ].map((faq, i) => (
              <details key={i} className="glass-card group">
                <summary className="px-6 py-4 cursor-pointer font-medium flex items-center justify-between">
                  {faq.q}
                  <span className="text-dark-400 group-open:rotate-180 transition-transform">▼</span>
                </summary>
                <p className="px-6 pb-4 text-dark-400">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
