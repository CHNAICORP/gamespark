import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Navbar() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (token && userData) {
      setIsLoggedIn(true);
      setUser(JSON.parse(userData));
    }

    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsLoggedIn(false);
    setUser(null);
    navigate('/');
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      scrolled ? 'bg-dark-950/90 backdrop-blur-lg border-b border-dark-800/50 shadow-lg' : 'bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <span className="text-2xl group-hover:animate-bounce">🎮</span>
            <span className="text-xl font-bold">
              <span className="text-white">AI</span>
              <span className="gradient-text">GameSpark</span>
            </span>
          </Link>

          {/* 桌面端导航 */}
          <div className="hidden md:flex items-center gap-8">
            <Link to="/" className="text-dark-300 hover:text-white transition-colors">首页</Link>
            <Link to="/pricing" className="text-dark-300 hover:text-white transition-colors">定价</Link>
            <a href="#features" className="text-dark-300 hover:text-white transition-colors">功能</a>
            <a href="#tools" className="text-dark-300 hover:text-white transition-colors">AI工具</a>
            <Link to="/game-demo" className="text-primary-400 hover:text-primary-300 transition-colors font-medium flex items-center gap-1">
              🎮 Demo游戏
              <span className="text-[10px] bg-primary-500/20 text-primary-400 px-1.5 py-0.5 rounded-full">AI</span>
            </Link>
          </div>

          {/* 右侧按钮 */}
          <div className="hidden md:flex items-center gap-4">
            {isLoggedIn ? (
              <>
                <Link to="/dashboard" className="text-dark-300 hover:text-white transition-colors">
                  👋 {user?.username}
                </Link>
                <button onClick={handleLogout} className="btn-outline text-sm !py-2 !px-4">
                  退出
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-dark-300 hover:text-white transition-colors">登录</Link>
                <Link to="/register" className="btn-primary text-sm !py-2 !px-5">免费注册</Link>
              </>
            )}
          </div>

          {/* 移动端菜单按钮 */}
          <button
            className="md:hidden text-dark-300 hover:text-white p-2"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* 移动端菜单 */}
        {mobileOpen && (
          <div className="md:hidden py-4 border-t border-dark-800/50 animate-fade-in">
            <div className="flex flex-col gap-3">
              <Link to="/" className="text-dark-300 hover:text-white py-2" onClick={() => setMobileOpen(false)}>首页</Link>
              <Link to="/pricing" className="text-dark-300 hover:text-white py-2" onClick={() => setMobileOpen(false)}>定价</Link>
              <a href="#features" className="text-dark-300 hover:text-white py-2" onClick={() => setMobileOpen(false)}>功能</a>
              <a href="#tools" className="text-dark-300 hover:text-white py-2" onClick={() => setMobileOpen(false)}>AI工具</a>
              <Link to="/game-demo" className="text-primary-400 hover:text-primary-300 py-2 font-medium flex items-center gap-1" onClick={() => setMobileOpen(false)}>
                🎮 Demo游戏
                <span className="text-[10px] bg-primary-500/20 text-primary-400 px-1.5 py-0.5 rounded-full">AI</span>
              </Link>
              {isLoggedIn ? (
                <>
                  <Link to="/dashboard" className="text-primary-400 py-2" onClick={() => setMobileOpen(false)}>仪表盘</Link>
                  <button onClick={() => { handleLogout(); setMobileOpen(false); }} className="btn-outline text-center">退出</button>
                </>
              ) : (
                <>
                  <Link to="/login" className="text-dark-300 hover:text-white py-2" onClick={() => setMobileOpen(false)}>登录</Link>
                  <Link to="/register" className="btn-primary text-center" onClick={() => setMobileOpen(false)}>免费注册</Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
