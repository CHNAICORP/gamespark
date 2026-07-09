const express = require('express');
const cors = require('cors');
const { PORT } = require('./config');
const authRoutes = require('./routes/auth');
const subscriptionRoutes = require('./routes/subscription');
const aiToolsRoutes = require('./routes/aiTools');

const app = express();

// 中间件
app.use(cors());
app.use(express.json());

// 模拟数据存储
const users = [];
const subscriptions = [];
const aiProjects = [];

// 共享数据
app.set('users', users);
app.set('subscriptions', subscriptions);
app.set('aiProjects', aiProjects);

// 路由
app.use('/api/auth', authRoutes);
app.use('/api/subscription', subscriptionRoutes);
app.use('/api/ai-tools', aiToolsRoutes);

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`🚀 AI Game Dev SaaS API 运行在 http://localhost:${PORT}`);
});
