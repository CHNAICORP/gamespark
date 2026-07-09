const express = require('express');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { JWT_SECRET } = require('../config');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

const PLANS = {
  free: {
    name: '免费版',
    price: 0,
    features: ['基础AI助手', '每月10次生成', '社区支持', '1个项目'],
    aiCredits: 10,
    maxProjects: 1
  },
  pro: {
    name: '专业版',
    price: 99,
    features: ['高级AI模型', '每月500次生成', '优先支持', '无限项目', '代码导出', '自定义资产'],
    aiCredits: 500,
    maxProjects: 999
  },
  enterprise: {
    name: '企业版',
    price: 299,
    features: ['专属AI模型', '无限次生成', '7x24专属支持', '无限项目', 'API访问', '团队协作'],
    aiCredits: 9999,
    maxProjects: 9999
  }
};

// 获取所有套餐
router.get('/plans', (req, res) => {
  res.json({ plans: PLANS });
});

// 订阅套餐
router.post('/subscribe', requireAuth, (req, res) => {
  try {
    const { planId } = req.body;
    const plan = PLANS[planId];

    if (!plan) {
      return res.status(400).json({ error: '无效的套餐' });
    }

    const subscriptions = req.app.get('subscriptions');
    const users = req.app.get('users');

    // 更新用户套餐
    const user = users.find(u => u.id === req.user.userId);
    if (user) {
      user.plan = planId;
      user.aiCredits = plan.aiCredits;
    }

    // 创建订阅记录
    const subscription = {
      id: uuidv4(),
      userId: req.user.userId,
      planId,
      planName: plan.name,
      price: plan.price,
      status: 'active',
      startDate: new Date().toISOString(),
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
    };

    subscriptions.push(subscription);

    res.json({
      message: '订阅成功',
      subscription
    });
  } catch (err) {
    res.status(500).json({ error: '服务器错误' });
  }
});

// 获取当前订阅状态
router.get('/status', requireAuth, (req, res) => {
  try {
    const subscriptions = req.app.get('subscriptions');
    const userSub = subscriptions
      .filter(s => s.userId === req.user.userId)
      .sort((a, b) => new Date(b.startDate) - new Date(a.startDate));

    const current = userSub[0] || null;

    const users = req.app.get('users');
    const user = users.find(u => u.id === req.user.userId);

    res.json({
      currentSubscription: current,
      plan: user ? user.plan : 'free',
      aiCredits: user ? user.aiCredits : 0
    });
  } catch (err) {
    res.status(500).json({ error: '服务器错误' });
  }
});

// 获取订阅历史
router.get('/history', requireAuth, (req, res) => {
  try {
    const subscriptions = req.app.get('subscriptions');
    const userSub = subscriptions.filter(s => s.userId === req.user.userId);

    res.json({ subscriptions: userSub });
  } catch (err) {
    res.status(500).json({ error: '服务器错误' });
  }
});

module.exports = router;
