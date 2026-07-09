/**
 * 集中配置模块
 * 所有敏感配置从环境变量读取，提供默认回退值（仅用于开发环境）
 */
module.exports = {
  JWT_SECRET: process.env.JWT_SECRET || 'gamespark-secret-key-2024',
  JWT_EXPIRES_IN: '7d',
  PORT: process.env.PORT || 3001,
};
