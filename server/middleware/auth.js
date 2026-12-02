const { User } = require('../models');

async function checkAuth(req, res, next) {
  try {
    const userId = req.headers['x-user-id'];
    if (!userId) {
      return res.status(401).json({ error: 'Нет заголовка x-user-id' });
    }
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(401).json({ error: 'Пользователь не найден' });
    }
    req.currentUser = user;
    next();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

module.exports = checkAuth;