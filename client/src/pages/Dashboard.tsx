import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

interface User {
  id: string;
  username: string;
  email: string;
  plan: string;
  createdAt: string;
}

interface Project {
  id: string;
  toolId: string;
  prompt: string;
  result: any;
  createdAt: string;
}

interface AITool {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: string;
}

const PLAN_NAMES: Record<string, string> = {
  free: '免费版',
  pro: '专业版',
  enterprise: '企业版',
};

export default function Dashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [aiTools, setAiTools] = useState<AITool[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'tools' | 'projects'>('tools');
  const [selectedTool, setSelectedTool] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [generating, setGenerating] = useState(false);
  const [lastResult, setLastResult] = useState<Project | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (!token || !userData) {
      navigate('/login');
      return;
    }

    setUser(JSON.parse(userData));
    fetchData(token);
  }, [navigate]);

  const fetchData = async (token: string) => {
    try {
      const [toolsRes, projectsRes] = await Promise.all([
        fetch('/api/ai-tools/list'),
        fetch('/api/ai-tools/projects', {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      const toolsData = await toolsRes.json();
      const projectsData = await projectsRes.json();

      setAiTools(toolsData.tools || []);
      setProjects(projectsData.projects || []);
    } catch (err) {
      console.error('获取数据失败:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async (toolId: string) => {
    const token = localStorage.getItem('token');
    if (!token) return;

    setGenerating(true);
    setLastResult(null);

    try {
      const res = await fetch('/api/ai-tools/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ toolId, prompt: prompt || undefined }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || '生成失败');
      }

      setLastResult(data.project);
      setProjects(prev => [data.project, ...prev]);
      setSelectedTool(null);
      setPrompt('');
    } catch (err: any) {
      alert(`❌ ${err.message}`);
    } finally {
      setGenerating(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  if (loading) {
    return (
      <div className="pt-24 pb-20 px-4 text-center">
        <div className="text-4xl animate-bounce mb-4">⏳</div>
        <p className="text-dark-400">加载中...</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="pt-20 pb-20 px-4">
      <div className="max-w-7xl mx-auto">
        {/* 顶部信息栏 */}
        <div className="glass-card p-6 mb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold mb-1">
                👋 你好，<span className="gradient-text">{user.username}</span>
              </h1>
              <p className="text-dark-400 text-sm">
                当前套餐：<span className="text-primary-400 font-medium">{PLAN_NAMES[user.plan] || user.plan}</span>
                {user.plan === 'free' && (
                  <button onClick={() => navigate('/pricing')} className="ml-3 text-xs bg-primary-500/20 text-primary-300 px-3 py-1 rounded-full hover:bg-primary-500/30 transition-colors">
                    升级 →
                  </button>
                )}
              </p>
            </div>
            <div className="flex gap-3">
              <span className="text-dark-400 text-sm">📧 {user.email}</span>
              <button onClick={handleLogout} className="text-dark-400 hover:text-red-400 text-sm transition-colors">
                退出登录
              </button>
            </div>
          </div>
        </div>

        {/* 统计数据 */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { icon: '📁', label: '项目数', value: projects.length },
            { icon: '🤖', label: 'AI工具', value: aiTools.length },
            { icon: '⚡', label: '今日额度', value: user.plan === 'free' ? '10次' : '无限' },
            { icon: '⭐', label: '套餐', value: PLAN_NAMES[user.plan] },
          ].map((stat, i) => (
            <div key={i} className="glass-card p-4 text-center">
              <div className="text-2xl mb-1">{stat.icon}</div>
              <div className="text-lg font-bold gradient-text">{stat.value}</div>
              <div className="text-dark-500 text-xs">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Tab切换 */}
        <div className="flex gap-4 mb-8">
          <button
            onClick={() => setActiveTab('tools')}
            className={`px-6 py-3 rounded-xl font-medium transition-all ${
              activeTab === 'tools' ? 'bg-primary-600 text-white' : 'glass-card text-dark-300 hover:text-white'
            }`}
          >
            🤖 AI 工具箱
          </button>
          <button
            onClick={() => setActiveTab('projects')}
            className={`px-6 py-3 rounded-xl font-medium transition-all ${
              activeTab === 'projects' ? 'bg-primary-600 text-white' : 'glass-card text-dark-300 hover:text-white'
            }`}
          >
            📁 项目历史 ({projects.length})
          </button>
        </div>

        {/* Tools Tab */}
        {activeTab === 'tools' && (
          <div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {aiTools.map((tool) => (
                <div
                  key={tool.id}
                  className={`glass-card p-6 cursor-pointer transition-all duration-300 ${
                    selectedTool === tool.id ? 'border-primary-500/50 ring-2 ring-primary-500/20' : 'hover:-translate-y-1'
                  }`}
                  onClick={() => setSelectedTool(selectedTool === tool.id ? null : tool.id)}
                >
                  <div className="text-3xl mb-3">{tool.icon}</div>
                  <h3 className="text-lg font-semibold mb-2">{tool.name}</h3>
                  <p className="text-dark-400 text-sm mb-4">{tool.description}</p>

                  {/* 展开的输入区域 */}
                  {selectedTool === tool.id && (
                    <div className="mt-4 pt-4 border-t border-dark-700/50" onClick={(e) => e.stopPropagation()}>
                      <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        className="input-field mb-3 text-sm"
                        rows={3}
                        placeholder={`描述您想要的效果... (可选)`}
                      />
                      <button
                        onClick={() => handleGenerate(tool.id)}
                        disabled={generating}
                        className="btn-primary w-full !py-2 text-sm"
                      >
                        {generating ? '🤖 AI生成中...' : `🚀 使用 ${tool.name}`}
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* 生成结果展示 */}
            {lastResult && (
              <div className="mt-8 glass-card p-6 animate-fade-in">
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-2xl">✅</span>
                  <h3 className="text-lg font-semibold">生成结果</h3>
                </div>
                <pre className="bg-dark-900 rounded-xl p-4 text-sm text-dark-300 overflow-auto max-h-96">
                  {JSON.stringify(lastResult.result, null, 2)}
                </pre>
              </div>
            )}
          </div>
        )}

        {/* Projects Tab */}
        {activeTab === 'projects' && (
          <div>
            {projects.length === 0 ? (
              <div className="glass-card p-12 text-center">
                <div className="text-5xl mb-4">📭</div>
                <p className="text-dark-400 mb-4">还没有项目，去AI工具箱开始创作吧！</p>
                <button onClick={() => setActiveTab('tools')} className="btn-primary">
                  前往工具箱
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects.map((project) => (
                  <div key={project.id} className="glass-card p-6 hover:-translate-y-1 transition-all">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-2xl">
                        {aiTools.find(t => t.id === project.toolId)?.icon || '📄'}
                      </span>
                      <span className="text-dark-500 text-xs">
                        {new Date(project.createdAt).toLocaleString('zh-CN')}
                      </span>
                    </div>
                    <h3 className="font-semibold mb-2">
                      {aiTools.find(t => t.id === project.toolId)?.name || project.toolId}
                    </h3>
                    {project.prompt && (
                      <p className="text-dark-400 text-sm mb-3">「{project.prompt}」</p>
                    )}
                    <pre className="bg-dark-900 rounded-lg p-3 text-xs text-dark-400 overflow-auto max-h-32">
                      {JSON.stringify(project.result, null, 2).substring(0, 200)}...
                    </pre>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
