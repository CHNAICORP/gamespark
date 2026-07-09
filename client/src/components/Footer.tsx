import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-dark-950 border-t border-dark-800/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* 品牌 */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-2xl">🎮</span>
              <span className="text-xl font-bold">
                <span className="text-white">AI</span>
                <span className="gradient-text">GameSpark</span>
              </span>
            </div>
            <p className="text-dark-400 max-w-md">
              AI驱动的游戏开发SaaS平台。使用最先进的人工智能技术，
              帮助独立开发者和游戏工作室快速创建令人惊叹的游戏体验。
            </p>
          </div>

          {/* 产品 */}
          <div>
            <h4 className="text-white font-semibold mb-4">产品</h4>
            <ul className="space-y-2">
              <li><Link to="/pricing" className="text-dark-400 hover:text-white transition-colors">定价方案</Link></li>
              <li><Link to="/game-demo" className="text-dark-400 hover:text-white transition-colors">🎮 Demo游戏</Link></li>
              <li><a href="#features" className="text-dark-400 hover:text-white transition-colors">核心功能</a></li>
              <li><a href="#tools" className="text-dark-400 hover:text-white transition-colors">AI工具</a></li>
              <li><span className="text-dark-500">更新日志</span></li>
            </ul>
          </div>

          {/* 公司 */}
          <div>
            <h4 className="text-white font-semibold mb-4">关于</h4>
            <ul className="space-y-2">
              <li><span className="text-dark-500">关于我们</span></li>
              <li><span className="text-dark-500">博客</span></li>
              <li><span className="text-dark-500">联系我们</span></li>
              <li><span className="text-dark-500">隐私政策</span></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-8 border-t border-dark-800/50 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-dark-500 text-sm">© 2024 GameSpark. All rights reserved.</p>
          <div className="flex gap-4">
            <span className="text-dark-500 hover:text-white cursor-pointer transition-colors">🐦</span>
            <span className="text-dark-500 hover:text-white cursor-pointer transition-colors">💬</span>
            <span className="text-dark-500 hover:text-white cursor-pointer transition-colors">📺</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
