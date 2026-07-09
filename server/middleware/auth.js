const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config');

/**
 * JWT 鉴权中间件
 * 从 Authorization header 中提取 Bearer token，验证并挂载用户信息到 req.user
 */
function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: '未登录' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded; // { userId, iat, exp }
    next();
  } catch (err) {
    return res.status(401).json({ error: '登录已过期' });
  }
}

/**
 * 可选鉴权 - 不强制要求登录，但如果提供了 token 则解析
 */
function optionalAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      req.user = jwt.verify(token, JWT_SECRET);
    }
  } catch (_) {
    // 忽略无效 token
  }
  next();
}

module.exports = { requireAuth, optionalAuth };
